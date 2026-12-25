export function mediaFile(name) {
  return "./assets/images/rf-" + name.split("/").pop();
}
export async function unpackData(name) {
  const response = await fetch("./assets/texts/" + name + ".bin");
  if (!response.ok) throw new Error("Could not load " + name);
  return new Response(
    response.body.pipeThrough(new DecompressionStream("gzip")),
  ).json();
}
