const trimTrailingSlash = (value = '') => value.replace(/\/+$/, '');

export const API_BASE_URL = trimTrailingSlash(process.env.REACT_APP_API_URL || '/api');
export const ASSET_BASE_URL = trimTrailingSlash(process.env.REACT_APP_ASSET_BASE_URL || '');

export const toAssetUrl = (value) => {
  if (!value) {
    return '';
  }

  if (/^https?:\/\//i.test(value)) {
    return value;
  }

  const normalizedPath = value.startsWith('/') ? value : `/${value}`;
  const publicPath = normalizedPath.startsWith('/uploads/')
    ? `/api${normalizedPath}`
    : normalizedPath;

  return `${ASSET_BASE_URL}${publicPath}`;
};
