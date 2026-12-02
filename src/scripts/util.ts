export function strReplace(str: string, items: Record<string, string>): string {
  for (const n in items) {
    str = str.replaceAll(n, items[n]);
  }

  return str;
}

type Blobifier = (...data: BlobPart[]) => Blob;

const formats = [
  "png",
  "gif",
  "webp",
  "apng",
] as const;

export const Blobify = formats.reduce((prev, format) => {
  prev[format] = (...data: BlobPart[]) => {
    return new Blob(data, { type: "image/" + format });
  };

  return prev;
}, {} as Record<typeof formats[number], Blobifier>);

export function saveFile(data: Blob, filename: string) {
  const saverA = document.getElementById("saver") as HTMLAnchorElement;

  saverA.download = filename;
  saverA.href = URL.createObjectURL(data);
  saverA.click();
};

export function removeRx(svg: SVGSVGElement) {
  const
    rxBruhEl = svg.querySelector("rect[rx]")
  , rxBruhPrev = rxBruhEl.getAttribute("rx")
  ;
  rxBruhEl.setAttribute("rx", "");

  return function () {
    rxBruhEl.setAttribute("rx", rxBruhPrev);
  };
}

export function elId<T extends HTMLElement>(selector: string): T {
  return document.getElementById(selector) as T;
}
