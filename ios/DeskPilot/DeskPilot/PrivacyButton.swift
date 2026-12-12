import SwiftUI

struct PrivacyButton: View {
    @State private var showingPrivacy = false

    var body: some View {
        Button("Privacy") { showingPrivacy = true }
            .sheet(isPresented: $showingPrivacy) {
                NavigationStack {
                    ScrollView {
                        Text(verbatim: Self.policy)
                            .textSelection(.enabled)
                            .frame(maxWidth: .infinity, alignment: .leading)
                            .padding()
                    }
                    .navigationTitle("DeskPilot privacy")
                    .navigationBarTitleDisplayMode(.inline)
                    .toolbar {
                        ToolbarItem(placement: .confirmationAction) {
                            Button("Done") { showingPrivacy = false }
                        }
                    }
                }
            }
    }

    private static let policy: String = {
        guard let file = Bundle.main.url(forResource: "PRIVACY", withExtension: "md"),
              let text = try? String(contentsOf: file, encoding: .utf8) else {
            return "See the privacy policy at https://github.com/bidurkhatri/DeskPilot/blob/main/PRIVACY.md"
        }
        return text
    }()
}
