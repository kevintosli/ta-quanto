// Touch feedback of Tá Quanto: each moment plays its sound and the vibration
// that imitates it, as in the web app (src/services/SoundEngine.ts and
// Feedback.ts). The sounds are recordings of the web's own synthesizer
// (Kit/Sounds/*.wav, made by scripts/ios-kit/render-sounds.mjs).
import AVFoundation
import CoreHaptics
import UIKit

/// The moments with sound and vibration.
enum FeedbackSound: String, CaseIterable, Sendable {
    /// A number key or 00.
    case key
    /// ⌫, C/AC, deleting (swipe released, first tap of "Apagar histórico").
    case erase
    /// The quantity changed by one, a swipe reached "delete", a menu opened.
    case step
    /// The purchase was saved.
    case finish

    /// The vibration that imitates the sound, `[pulse, pause, pulse, …]` in ms:
    /// one pulse per hit of the sound, longer for heavier sounds.
    var hapticPattern: [Double] {
        switch self {
        case .key: return [10]
        case .erase: return [18]
        case .step: return [24]
        case .finish: return [10, 80, 10]
        }
    }
}

/// Sound and vibration together, as the person's settings allow
/// (Ajustes › Toque e som).
@MainActor
final class Feedback {
    var haptics = true
    var sound = true

    private let taptic = TapticHaptics()
    private let player = SoundPlayer()

    init() {
        // Interface sounds: quiet with the silent switch, mixed with music
        try? AVAudioSession.sharedInstance().setCategory(.ambient)
    }

    /// Call at launch and when the app comes back, so the first tap isn't late.
    func warmUp() {
        taptic.warmUp()
        if sound { player.warmUp() }
    }

    func play(_ moment: FeedbackSound) {
        if sound { player.play(moment) }
        if haptics { taptic.play(moment.hapticPattern) }
    }

    /// "Testar som e vibração": every sound once, in order, with the web's gaps.
    func playSample() async {
        let sample: [(FeedbackSound, Int)] = [(.key, 60), (.erase, 200), (.step, 200), (.finish, 260)]
        for (moment, gap) in sample {
            try? await Task.sleep(for: .milliseconds(gap))
            player.play(moment)
            if haptics { taptic.play(moment.hapticPattern) }
        }
    }
}

/// Plays the recorded sounds with low latency. Each play is pitched ±3% at
/// random, like the web's jitter, so repeated keys don't sound synthetic.
@MainActor
final class SoundPlayer {
    private let engine = AVAudioEngine()
    private var buffers: [FeedbackSound: AVAudioPCMBuffer] = [:]
    private var voices: [(player: AVAudioPlayerNode, pitch: AVAudioUnitVarispeed)] = []
    private var nextVoice = 0

    /// `voices`: how many sounds can ring at once (fast typing overlaps).
    init(voices count: Int = 4) {
        for sound in FeedbackSound.allCases {
            guard let url = Bundle.main.url(forResource: sound.rawValue, withExtension: "wav"),
                  let file = try? AVAudioFile(forReading: url),
                  let buffer = AVAudioPCMBuffer(pcmFormat: file.processingFormat, frameCapacity: AVAudioFrameCount(file.length)),
                  (try? file.read(into: buffer)) != nil
            else { continue }
            buffers[sound] = buffer
        }
        let format = buffers.values.first?.format
        for _ in 0..<count {
            let player = AVAudioPlayerNode()
            let pitch = AVAudioUnitVarispeed()
            engine.attach(player)
            engine.attach(pitch)
            engine.connect(player, to: pitch, format: format)
            engine.connect(pitch, to: engine.mainMixerNode, format: format)
            voices.append((player, pitch))
        }
    }

    /// Starts the engine; iOS stops it on interruptions (calls, other apps),
    /// so this runs again before each sound.
    func warmUp() {
        guard !engine.isRunning else { return }
        engine.prepare()
        try? engine.start()
    }

    func play(_ sound: FeedbackSound) {
        guard let buffer = buffers[sound], !voices.isEmpty else { return }
        warmUp()
        guard engine.isRunning else { return }
        let voice = voices[nextVoice]
        nextVoice = (nextVoice + 1) % voices.count
        voice.player.stop()
        voice.pitch.rate = Float.random(in: 0.97...1.03)
        voice.player.scheduleBuffer(buffer, at: nil, options: [])
        voice.player.play()
    }
}

/// Plays vibration patterns on the Taptic Engine. Each pulse becomes one tap,
/// stronger and duller the longer it is: a key is light and crisp (`[10]`),
/// erasing softer and deeper (`[18]`), a quantity step a dull knock (`[24]`),
/// finishing two crisp taps (`[10, 80, 10]`).
@MainActor
final class TapticHaptics {
    private struct Pulse {
        /// Start, in seconds from the beginning of the pattern.
        let at: TimeInterval
        /// Length in ms.
        let ms: Double
    }

    /// Pulse lengths of the patterns: from a dry key click to the wooden "tock".
    private static let shortest = 6.0
    private static let longest = 24.0

    private lazy var engine: CHHapticEngine? = Self.makeEngine()
    private lazy var fallback = UIImpactFeedbackGenerator(style: .rigid)

    /// Start the engine early, so the first tap isn't late.
    func warmUp() {
        try? engine?.start()
        fallback.prepare()
    }

    func play(_ pattern: [Double]) {
        let pulses = Self.pulses(pattern)
        guard !pulses.isEmpty else { return }
        if !playCoreHaptics(pulses) { playImpacts(pulses) }
    }

    /// `[pulse, pause, pulse, …]` → each pulse with its start time.
    private static func pulses(_ pattern: [Double]) -> [Pulse] {
        var pulses: [Pulse] = []
        var at = 0.0
        for (index, ms) in pattern.enumerated() where ms.isFinite && ms >= 0 {
            if index.isMultiple(of: 2), ms > 0 { pulses.append(Pulse(at: at / 1000, ms: ms)) }
            at += ms
        }
        return pulses
    }

    /// 0 for the shortest pulse, 1 for the longest.
    private static func weight(_ ms: Double) -> Double {
        min(1, max(0, (ms - shortest) / (longest - shortest)))
    }

    /// Longer pulses (heavier sounds) tap harder…
    private static func intensity(_ ms: Double) -> Float {
        Float(0.55 + 0.4 * weight(ms))
    }

    /// …and duller: sharpness follows the pitch of the sound.
    private static func sharpness(_ ms: Double) -> Float {
        Float(0.85 - 0.75 * weight(ms))
    }

    private static func makeEngine() -> CHHapticEngine? {
        guard CHHapticEngine.capabilitiesForHardware().supportsHaptics,
              let engine = try? CHHapticEngine()
        else { return nil }
        engine.playsHapticsOnly = true
        return engine
    }

    /// The whole pattern as one Core Haptics pattern: exact timing.
    private func playCoreHaptics(_ pulses: [Pulse]) -> Bool {
        guard let engine else { return false }
        do {
            // Does nothing if it is running; restarts it after iOS stopped it
            try engine.start()
            let events = pulses.map { pulse in
                CHHapticEvent(
                    eventType: .hapticTransient,
                    parameters: [
                        CHHapticEventParameter(parameterID: .hapticIntensity, value: Self.intensity(pulse.ms)),
                        CHHapticEventParameter(parameterID: .hapticSharpness, value: Self.sharpness(pulse.ms)),
                    ],
                    relativeTime: pulse.at
                )
            }
            let player = try engine.makePlayer(with: CHHapticPattern(events: events, parameters: []))
            try player.start(atTime: CHHapticTimeImmediate)
            return true
        } catch {
            return false
        }
    }

    /// Without Core Haptics: one UIKit impact per pulse.
    private func playImpacts(_ pulses: [Pulse]) {
        let generator = fallback
        for pulse in pulses {
            let intensity = CGFloat(Self.intensity(pulse.ms))
            Task { @MainActor in
                if pulse.at > 0 { try? await Task.sleep(for: .seconds(pulse.at)) }
                generator.impactOccurred(intensity: intensity)
            }
        }
    }
}
