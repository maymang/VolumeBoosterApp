import WidgetKit
import SwiftUI

struct GiftEntry: TimelineEntry {
    let date: Date
}

struct GiftProvider: TimelineProvider {
    func placeholder(in context: Context) -> GiftEntry {
        GiftEntry(date: Date())
    }

    func getSnapshot(in context: Context, completion: @escaping (GiftEntry) -> Void) {
        completion(GiftEntry(date: Date()))
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<GiftEntry>) -> Void) {
        let entry = GiftEntry(date: Date())
        completion(Timeline(entries: [entry], policy: .never))
    }
}

struct VolumeBoosterWidgetView: View {
    var entry: GiftEntry

    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            HStack(spacing: 8) {
                Image(systemName: "gift.fill")
                    .font(.system(size: 16, weight: .semibold))
                    .foregroundColor(.white)
                    .frame(width: 30, height: 30)
                    .background(Color(red: 0.745, green: 0.094, blue: 0.365))
                    .clipShape(RoundedRectangle(cornerRadius: 8, style: .continuous))

                VStack(alignment: .leading, spacing: 1) {
                    Text("هدية لميود")
                        .font(.system(size: 14, weight: .bold))
                        .foregroundColor(Color(red: 0.173, green: 0.059, blue: 0.118))
                    Text("من محمد")
                        .font(.system(size: 11, weight: .medium))
                        .foregroundColor(Color(red: 0.478, green: 0.180, blue: 0.325))
                }

                Spacer()

                Text("250%")
                    .font(.system(size: 10, weight: .bold))
                    .foregroundColor(Color(red: 0.745, green: 0.094, blue: 0.365))
                    .padding(.horizontal, 8)
                    .padding(.vertical, 3)
                    .background(Color(red: 0.988, green: 0.918, blue: 0.945))
                    .clipShape(Capsule())
            }

            Spacer()

            HStack(spacing: 6) {
                Image(systemName: "waveform")
                    .font(.system(size: 12, weight: .semibold))
                Text("فتح التطبيق")
                    .font(.system(size: 12, weight: .semibold))
            }
            .foregroundColor(.white)
            .frame(maxWidth: .infinity)
            .padding(.vertical, 8)
            .background(Color(red: 0.745, green: 0.094, blue: 0.365))
            .clipShape(RoundedRectangle(cornerRadius: 12, style: .continuous))
        }
        .padding(14)
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        .background(Color(red: 1.0, green: 0.961, blue: 0.973))
    }
}

@main
struct VolumeBoosterWidget: Widget {
    let kind = "VolumeBoosterWidget"

    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: GiftProvider()) { entry in
            VolumeBoosterWidgetView(entry: entry)
        }
        .configurationDisplayName("هدية لميود")
        .description("مُضخّم الصوت حتى 250%")
        .supportedFamilies([.systemSmall, .systemMedium])
    }
}
