// Forked and modified from https://github.com/pmkroeker/rasterize-svg
// src/rasterize.ts
// src/serialize.ts

/*
  MIT License

  Copyright (c) 2018 Peter

  Permission is hereby granted, free of charge, to any person obtaining a copy
  of this software and associated documentation files (the "Software"), to deal
  in the Software without restriction, including without limitation the rights
  to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
  copies of the Software, and to permit persons to whom the Software is
  furnished to do so, subject to the following conditions:

  The above copyright notice and this permission notice shall be included in all
  copies or substantial portions of the Software.

  THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
  IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
  FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
  AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
  LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
  OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
  SOFTWARE.
*/

const svgAnimateSelector = "*:has(> animate)";

export function serialize(svgOriginal: SVGSVGElement, preserveAnim?: true): Blob {
    const svg = svgOriginal.cloneNode(true) as SVGSVGElement;

    if (!preserveAnim) {
      const
        svgAnim = svg.querySelector(svgAnimateSelector) as SVGTextElement | SVGTSpanElement
      , svgAnimOriginal = svgOriginal.querySelector(svgAnimateSelector) as SVGTextElement | SVGTSpanElement
      ;

      svg.getElementsByTagName("animate")[0].remove();

      svgAnim.setAttribute(
          "y",
          svgAnimOriginal.y.animVal[0].valueAsString,
        )
      ;
    }

    return new Blob([
      new XMLSerializer().serializeToString(svg)
    ], {
        type: "image/svg+xml",
    });
}

export function rasterize(svg: SVGSVGElement): Promise<Blob> {
    const
      canvas = document.getElementById("canvas") as HTMLCanvasElement
    , context = canvas.getContext("2d")
    ;

    let resolve: (val: Blob) => void;
    let reject: () => void;

    const
      promise = new Promise<Blob>((y, n) => (resolve = y, reject = n))
    , image = new Image()
    , width = parseInt(svg.getAttribute("width"))
    , height = parseInt(svg.getAttribute("height"))
    ;

    image.addEventListener("error", reject);

    image.addEventListener("load", () => {
        canvas.height = height;
        canvas.width = width;

        context.drawImage(image, 0, 0, width, height);
        context.canvas.toBlob(resolve);
    });

    image.src = URL.createObjectURL(serialize(svg));

    return promise;
}
