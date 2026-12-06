import ArcadeIslandKit
import Capacitor
import UIKit

/// Opens `benchmarkarcade://play/<game>` back into that game's hub page.
enum ArcadeIslandRouter {
    private static let games: Set<String> = [
        "blockblast", "solitaire", "sudoku", "nonogram", "minesweeper",
        "mahjong", "codebreaker", "wordsearch", "spidersolitaire", "spades"
    ]
    private static var pending: URL?
    private static var attempts = 0

    @discardableResult
    static func handle(_ url: URL) -> Bool {
        guard url.scheme == "benchmarkarcade" else { return false }
        pending = url
        attempts = 0
        flush()
        return true
    }

    static func flushIntent() {
        guard let payload = ArcadeIslandInbox.take(), let action = payload["action"] else { return }
        let game = payload["game"] ?? ""
        let token = payload["id"] ?? ""
        let js = "window.ArcadeIsland&&window.ArcadeIsland.applyIntent({game:'\(game)',action:'\(action)',id:'\(token)'})"
        deliver(js, attempts: 0)
    }

    private static func deliver(_ js: String, attempts: Int) {
        guard let webView = bridgeController()?.bridge?.webView else {
            if attempts < 15 {
                DispatchQueue.main.asyncAfter(deadline: .now() + 0.2) { deliver(js, attempts: attempts + 1) }
            }
            return
        }
        webView.evaluateJavaScript(js, completionHandler: nil)
    }

    static func flush() {
        guard let url = pending, let path = destination(for: url) else { return }
        guard let webView = bridgeController()?.bridge?.webView,
              !webView.isLoading,
              webView.url?.host == "localhost" else {
            if attempts < 35 {
                attempts += 1
                DispatchQueue.main.asyncAfter(deadline: .now() + 0.3) { flush() }
            }
            return
        }
        pending = nil
        attempts = 0
        let js = "if(location.pathname!=='\(path)'){window.location.assign('\(path)?continue=1')}"
        webView.evaluateJavaScript(js, completionHandler: nil)
    }

    private static func destination(for url: URL) -> String? {
        let game: String
        if url.host == "play" {
            game = url.path.split(separator: "/").first.map(String.init) ?? ""
        } else {
            game = url.host ?? ""
        }
        guard games.contains(game) else { return nil }
        return "/\(game)/www/game.html"
    }

    private static func bridgeController() -> CAPBridgeViewController? {
        let scenes = UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }
        for scene in scenes {
            for window in scene.windows {
                if let controller = window.rootViewController as? CAPBridgeViewController {
                    return controller
                }
            }
        }
        return nil
    }
}
