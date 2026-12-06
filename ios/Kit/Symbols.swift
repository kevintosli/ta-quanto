// The SF Symbols of Tá Quanto, as drawn in the Figma page "iOS App".
// Figma shows each symbol as an SF Pro glyph; the names below are the ones
// the glyphs stand for. A name marked "check" is our reading of the glyph:
// confirm it in Apple's SF Symbols app before shipping.
import SwiftUI

enum TQSymbol: String, CaseIterable, Sendable {
    // Tabs and the + of the tab bar
    /// Produtos tab. The tab shows the .fill variant when selected.
    case products = "carrot"
    /// Carrinho tab, Live Activity, quick action Carrinho.
    case cart = "cart"
    case add = "plus"

    // Entry bar (adicionar item / produto)
    case close = "xmark"
    case minus = "minus"
    /// Second button of the cart's entry bar: adds and keeps the bar open. (check)
    case addAndNext = "goforward.plus"
    /// Clears the product name field.
    case clear = "xmark.circle.fill"

    // Carrinho
    case location = "mappin.and.ellipse"
    /// Account button while anonymous.
    case accountAdd = "person.crop.circle.badge.plus"
    /// Account button once signed in with Apple or Google (or the person's photo).
    case account = "person.crop.circle"
    case more = "ellipsis"
    case share = "square.and.arrow.up"
    /// Empty cart, empty Produtos and the ✓ (Concluído) of the Conta sheet.
    case done = "checkmark"

    // Menus
    /// Selecionar, and "Compra concluída" in the Live Activity.
    case checkCircle = "checkmark.circle"
    /// Renomear, quick action "Lembrar de Comprar". (check)
    case rename = "pencil.line"
    case price = "brazilianrealsign.circle"
    /// Alterar Quantidade (the "№" glyph). (check)
    case quantity = "number"
    case remove = "minus.circle"
    case archive = "archivebox"
    case export = "arrow.down.doc"
    case trash = "trash"

    // Conta
    /// Aparência (three overlapping circles). (check)
    case appearance = "camera.filters"
    case appearanceAutomatic = "circle.lefthalf.filled"
    case appearanceLight = "sun.max"
    case appearanceDark = "moon.stars"
    case settings = "gearshape"
    /// Convidar amigos. (check)
    case invite = "qrcode"
    /// Novidades. (check)
    case news = "newspaper"

    // Produtos
    case search = "magnifyingglass"
    case collapse = "chevron.down"
    case disclosure = "chevron.right"
}

extension Image {
    /// `Image(.cart)`: an SF Symbol of the app. It takes the font and the
    /// weight of the text around it, like the system icons.
    init(_ symbol: TQSymbol) {
        self.init(systemName: symbol.rawValue)
    }
}

extension Label where Title == Text, Icon == Image {
    /// `Label("Arquivo", .archive)`: a row or menu item with its symbol.
    init(_ title: LocalizedStringKey, _ symbol: TQSymbol) {
        self.init(title, systemImage: symbol.rawValue)
    }
}
