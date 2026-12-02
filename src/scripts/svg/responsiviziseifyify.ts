export default function (svg: SVGSVGElement, setWidth?: number): void {
  const
    width = (
      setWidth ??
      Math.ceil(
        // fkking hate this
        svg.getElementsByTagName("text")[0].getBBox().width
        + 19 // right padding
      )
    ).toString()
  ;

  svg.setAttribute("width", width);
  svg.setAttribute(
    "viewBox",
    svg
      .getAttribute("viewBox")
      .replace(/0 0 \d+ (\d+)/, "0 0 " + width + " $1")
    ,
  );
}
