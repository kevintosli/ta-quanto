// The app's icons on iOS: SF Symbols in place of the web's Lucide icons.
// The Figma component "Ícone (Lucide)" names each variant's symbol.
import SwiftUI

enum TQSymbol: String, CaseIterable, Sendable {
    case alert = "exclamationmark.circle"
    case backspace = "delete.left"
    case calculator = "plus.forwardslash.minus"
    case cart = "cart"
    case cartPlus = "cart.badge.plus"
    case check = "checkmark"
    case close = "xmark"
    case chevronDown = "chevron.down"
    case edit = "pencil"
    case history = "clock.arrow.circlepath"
    case info = "info.circle"
    case minus = "minus"
    case music = "music.note"
    case plus = "plus"
    case settings = "gearshape"
    case success = "checkmark.circle"
    case trash = "trash"
    case vibrate = "iphone.radiowaves.left.and.right"
    case volume = "speaker.wave.2"
    /// Ajustes › Conta (native only).
    case account = "person.crop.circle"
    case signOut = "rectangle.portrait.and.arrow.right"

    /// The web's Lucide icon it stands for (Figma "Nome=…"), if any.
    var lucideName: String? {
        switch self {
        case .alert: return "circle-alert"
        case .backspace: return "delete"
        case .calculator: return "calculator"
        case .cart: return "shopping-cart"
        case .cartPlus: return "shopping-cart-plus"
        case .check: return "check"
        case .close: return "x"
        case .chevronDown: return "chevron-down"
        case .edit: return "pencil"
        case .history: return "history"
        case .info: return "info"
        case .minus: return "minus"
        case .music: return "music"
        case .plus: return "plus"
        case .settings: return "settings"
        case .success: return "circle-check"
        case .trash: return "trash-2"
        case .vibrate: return "vibrate"
        case .volume: return "volume-2"
        case .account, .signOut: return nil
        }
    }
}

/// An SF Symbol in a square box of `size` points, as the Figma icons (24 pt
/// next to body text). The symbol takes the weight of the text beside it,
/// like the web's icon strokes follow the typography: .regular next to
/// regular text, .medium next to medium text. Colour it with
/// .foregroundStyle(Color.iconPrimary) and friends.
struct TQIcon: View {
    var symbol: TQSymbol
    var size: CGFloat = 24
    var weight: Font.Weight = .regular

    init(_ symbol: TQSymbol, size: CGFloat = 24, weight: Font.Weight = .regular) {
        self.symbol = symbol
        self.size = size
        self.weight = weight
    }

    var body: some View {
        Image(systemName: symbol.rawValue)
            // The drawing fills about 20 pt of a 24 pt box, like Lucide's
            .font(.system(size: size * 0.8, weight: weight))
            .frame(width: size, height: size)
            .accessibilityHidden(true)
    }
}
