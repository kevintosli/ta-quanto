// Touch feedback of Tá Quanto: the iPhone's own vibrations (UIKit feedback
// generators), one per moment. They follow Ajustes › Sons e Tato › Tato do
// Sistema, so the app has no switch of its own. The system keyboard plays its
// own clicks: the app has no sounds.
import UIKit

/// The moments with feedback.
enum FeedbackMoment: Sendable {
    /// An item went into the cart or a product into Produtos.
    case add
    /// The quantity changed by one (− +).
    case step
    /// An item or product removed, a purchase deleted.
    case remove
    /// The purchase was concluded or archived.
    case conclude
    /// Something refused: a digit past the price limit, a quantity past 99.
    case refused
}

/// The iPhone's own vibrations: the same ones the system and Apple's apps use.
@MainActor
final class Feedback {
    /// Adding: a firm, short tap.
    private let tap = UIImpactFeedbackGenerator(style: .medium)
    /// Removing: a softer, duller tap.
    private let soft = UIImpactFeedbackGenerator(style: .soft)
    /// A quantity step: the tick of a picker.
    private let tick = UISelectionFeedbackGenerator()
    /// Concluded and refused.
    private let notice = UINotificationFeedbackGenerator()

    /// Call at launch and when the app comes back, so the first tap isn't late.
    func warmUp() {
        tap.prepare()
        soft.prepare()
        tick.prepare()
        notice.prepare()
    }

    func play(_ moment: FeedbackMoment) {
        switch moment {
        case .add:
            tap.impactOccurred()
            tap.prepare()
        case .step:
            tick.selectionChanged()
            tick.prepare()
        case .remove:
            soft.impactOccurred()
            soft.prepare()
        case .conclude:
            notice.notificationOccurred(.success)
            notice.prepare()
        case .refused:
            notice.notificationOccurred(.error)
            notice.prepare()
        }
    }
}
