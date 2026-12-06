// Touch feedback of Tá Quanto: each moment plays its sound and an iPhone
// system vibration (UIKit feedback generators), as the person's settings
// allow. The sounds are recordings of the web's own synthesizer
// (Kit/Sounds/*.wav, made by scripts/ios-kit/render-sounds.mjs).
import AVFoundation
import UIKit

/// The moments with feedback.
enum FeedbackMoment: Sendable {
    /// A number key or 00.
    case key
    /// ⌫, C/AC, deleting (a swipe released past the limit, the first tap of "Apagar histórico").
    case erase
    /// The quantity changed by one (+ −), a swipe reached the delete limit.
    case step
    /// The purchase was saved.
    case finish
    /// A product added or saved, a purchase reused.
    case success
    /// Something refused: no price yet, quantity above 99, price too long.
    case refused

    /// The sound of the moment (the web's sounds), if it has one.
    var sound: FeedbackSound? {
        switch self {
        case .key: return .key
        case .erase: return .erase
        case .step: return .step
        case .finish: return .finish
        case .success, .refused: return nil
        }
    }
}

/// The recorded sounds (Kit/Sounds/<name>.wav).
enum FeedbackSound: String, CaseIterable, Sendable {
    case key, erase, step, finish
}

/// Sound and vibration together, as Ajustes › Toque e som allow.
@MainActor
final class Feedback {
    var haptics = true
    var sound = true

    private let vibration = SystemHaptics()
    private let player = SoundPlayer()

    init() {
        // Interface sounds: quiet with the silent switch, mixed with music
        try? AVAudioSession.sharedInstance().setCategory(.ambient)
    }

    /// Call at launch and when the app comes back, so the first tap isn't late.
    func warmUp() {
        vibration.prepare()
        if sound { player.warmUp() }
    }

    func play(_ moment: FeedbackMoment) {
        if sound, let name = moment.sound { player.play(name) }
        if haptics { vibration.play(moment) }
    }

    /// "Testar som e vibração": key, erase, step and finish, with the web's gaps.
    func playSample() async {
        let sample: [(FeedbackMoment, Int)] = [(.key, 60), (.erase, 200), (.step, 200), (.finish, 260)]
        for (moment, gap) in sample {
            try? await Task.sleep(for: .milliseconds(gap))
            if let name = moment.sound { player.play(name) }
            if haptics { vibration.play(moment) }
        }
    }
}

/// The iPhone's own vibrations: the same ones the system and Apple's apps
/// use, which also follow Ajustes › Sons e Tato › Tato do Sistema.
@MainActor
final class SystemHaptics {
    /// A key: a light, crisp tap.
    private let tap = UIImpactFeedbackGenerator(style: .light)
    /// Erasing: a softer, duller tap.
    private let soft = UIImpactFeedbackGenerator(style: .soft)
    /// A quantity step: the tick of a picker.
    private let tick = UISelectionFeedbackGenerator()
    /// Success and refusal.
    private let notice = UINotificationFeedbackGenerator()

    /// Wakes the Taptic Engine, so the next vibration isn't late.
    func prepare() {
        tap.prepare()
        soft.prepare()
        tick.prepare()
        notice.prepare()
    }

    func play(_ moment: FeedbackMoment) {
        switch moment {
        case .key:
            tap.impactOccurred()
            tap.prepare()
        case .erase:
            soft.impactOccurred()
            soft.prepare()
        case .step:
            tick.selectionChanged()
            tick.prepare()
        case .finish, .success:
            notice.notificationOccurred(.success)
            notice.prepare()
        case .refused:
            notice.notificationOccurred(.error)
            notice.prepare()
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
