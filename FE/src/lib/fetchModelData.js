import { useEffect, useState } from "react";

export const API_URL = process.env.REACT_APP_API_URL || "http://localhost:8081";

async function fetchModel(url) {
  const response = await fetch(API_URL + url);
  if (response.status === 400) {
    const { message } = await response.json();
    throw new Error(message);
  }
  if (!response.ok) {
    throw new Error("Could not load data.");
  }
  return response.json();
}

export function useModel(url) {
  const [result, setResult] = useState({});

  useEffect(() => {
    let active = true;
    fetchModel(url)
      .then((data) => {
        if (active) setResult({ url, data });
      })
      .catch((error) => {
        if (active) setResult({ url, error: error.message });
      });

    return () => {
      active = false;
    };
  }, [url]);

  return result.url === url ? result : {};
}

export default fetchModel;
