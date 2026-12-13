import { useEffect, useState } from "react";
import { BASE_API } from "../api";
import seedConfig from "./seedConfig";

const CACHE_TTL_MS = 60 * 1000;
let publishedConfigCache = null;
let publishedConfigExpiresAt = 0;
let publishedConfigRequest = null;

function isPageConfig(value) {
  return Boolean(
    value
    && value.version === 1
    && value.theme
    && value.seo
    && Array.isArray(value.sections)
  );
}

async function fetchPageConfig(previewToken) {
  const endpoint = `${BASE_API}/api/v1/public/home-page`;
  const url = previewToken
    ? `${endpoint}?preview=${encodeURIComponent(previewToken)}`
    : endpoint;
  const response = await fetch(url, {
    headers: { Accept: "application/json" },
    cache: previewToken ? "no-store" : "default",
  });
  if (!response.ok) {
    throw new Error(`Home page config request failed (${response.status})`);
  }
  const payload = await response.json();
  if (!payload?.success || !isPageConfig(payload.data)) {
    throw new Error("The server returned an invalid home page configuration");
  }
  return payload.data;
}

function getPublishedConfig() {
  if (publishedConfigCache && Date.now() < publishedConfigExpiresAt) {
    return Promise.resolve(publishedConfigCache);
  }
  if (!publishedConfigRequest) {
    publishedConfigRequest = fetchPageConfig("")
      .then((config) => {
        publishedConfigCache = config;
        publishedConfigExpiresAt = Date.now() + CACHE_TTL_MS;
        return config;
      })
      .finally(() => {
        publishedConfigRequest = null;
      });
  }
  return publishedConfigRequest;
}

export default function useHomePageConfig(previewToken) {
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(!config);
    const request = previewToken
      ? fetchPageConfig(previewToken)
      : getPublishedConfig();

    request
      .then((nextConfig) => {
        if (active) setConfig(nextConfig);
      })
      .catch((error) => {
        console.warn("Could not load the home page config; using the bundled seed.", error);
        if (active) setConfig(seedConfig);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  // The token is the only external input; current config is intentionally not a dependency.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [previewToken]);

  return { config, loading, isPreview: Boolean(previewToken) };
}

export function clearHomePageConfigCache() {
  publishedConfigCache = null;
  publishedConfigExpiresAt = 0;
  publishedConfigRequest = null;
}
