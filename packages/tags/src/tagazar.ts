import figlet, { FigletOptions } from "figlet";
import path from "node:path";
import fs from "node:fs/promises";
import { spinner } from "zx";

export class Tagazar {
  private _cppHeader: string = "";

  constructor(
    private readonly _word: string,
    private readonly _width = 80,
    private readonly _horizontalLayout: FigletOptions["horizontalLayout"] = "default",
    private readonly _verticalLayout: FigletOptions["verticalLayout"] = "default",
    private readonly _headerFileNAme: string = path.resolve(
      __dirname,
      "tags.h",
    ),
  ) {}

  private getTagCppVariable(tag: string, index: number) {
    const buffer = Buffer.from(tag, "utf-8");

    return `const char tag_${index}[${buffer.length + 1}] = {${Array.from(
      buffer,
    )
      .map((b) => "0x" + b.toString(16).padStart(2, "0"))
      .join(",")},0x0};\n`;
  }

  private async getTagFromFont(font: string) {
    return figlet.text(this._word, {
      font,
      horizontalLayout: this._horizontalLayout,
      verticalLayout: this._verticalLayout,
      width: this._width,
      whitespaceBreak: true,
    });
  }

  async work() {
    let vars = "";
    let dict = "tag_";
    let idx = 0;
    let size = 0;

    try {
      const fonts = await figlet.fonts();
      await spinner(async () => {
        for (idx = 0; idx < fonts.length; idx++) {
          const tag = await this.getTagFromFont(fonts[idx]);
          if (tag.length === 0) {
            console.warn(`Skipping tag ${idx}`);
            continue;
          }
          size += 1;
          vars += this.getTagCppVariable(tag, idx);
          dict += `${idx}${idx + 1 < fonts.length ? ",tag_" : ""}`;
        }
      });

      this._cppHeader = `${vars}\nconst std::string TAGS[${size + 1}] = {${dict}};\nconst int TAGS_SIZE = ${size + 1};`;
    } catch (err) {
      console.error("[getTags] Error for font at idx", idx);
      throw err;
    }
  }

  async saveHeader() {
    await fs.writeFile(this._headerFileNAme, this._cppHeader);
    console.log("Header file generated at:", this._headerFileNAme);
  }
}
