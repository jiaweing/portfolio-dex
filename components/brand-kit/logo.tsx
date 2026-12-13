import { KIT, LOGOS } from "@/components/brand-kit/data";
import { SAMPLE, Section, Tile } from "@/components/brand-kit/layout";
import { FileLink } from "@/components/brand-kit/parts";

/** The logo: on its own, as an app icon and beside the name */
export function LogoSection() {
  return (
    <Section
      id="logo"
      index={2}
      lede="A parted fringe over round glasses, drawn from the beach portrait. It is one solid colour: ink on light fills, paper on dark ones."
      title="The logo"
    >
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {LOGOS.map((logo) => (
          <Tile
            key={logo.file}
            name={logo.name}
            note={logo.note}
            sample={
              <div className={SAMPLE} data-on={logo.on}>
                {/* biome-ignore lint/performance/noImgElement: an SVG from the kit, drawn as it downloads */}
                <img
                  alt={`Jia Wei Ng logo: ${logo.name}`}
                  className={logo.fit}
                  height={logo.height}
                  loading="lazy"
                  src={`${KIT}/logo/${logo.file}.svg`}
                  width={logo.width}
                />
              </div>
            }
          >
            <FileLink
              href={`${KIT}/logo/${logo.file}.svg`}
              label={`${logo.name}, SVG`}
            >
              SVG
            </FileLink>
            <FileLink
              href={`${KIT}/logo/${logo.file}.png`}
              label={`${logo.name}, PNG`}
            >
              PNG
            </FileLink>
          </Tile>
        ))}
      </div>
    </Section>
  );
}
