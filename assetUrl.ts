const ASSET_DIRECTORY = '/assets/joaillerie/';

export function assetUrl(path: string): string {
  const fileName = path.startsWith(ASSET_DIRECTORY)
    ? path.slice(ASSET_DIRECTORY.length)
    : path;
  return `${import.meta.env.BASE_URL}assets/joaillerie/${fileName}`;
}
