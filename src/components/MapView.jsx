import { useEffect, useRef } from "react";
import * as mapboxgl from "mapbox-gl/esm";
import "mapbox-gl/dist/mapbox-gl.css";
import MapboxGeocoder from "@mapbox/mapbox-gl-geocoder";
import "@mapbox/mapbox-gl-geocoder/dist/mapbox-gl-geocoder.css";

const HCM = [106.7009, 10.7769]; // [longitude, latitude]
const PLACEHOLDER_TOKEN = "pk.DAN_TOKEN_PUBLIC_CUA_BAN";

function MapView({ onLocationChange }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const callbackRef = useRef(onLocationChange);
  const token = import.meta.env.VITE_MAPBOX_TOKEN;
  const hasValidToken = Boolean(token && token !== PLACEHOLDER_TOKEN);

  useEffect(() => {
    callbackRef.current = onLocationChange;
  }, [onLocationChange]);

  useEffect(() => {
    if (!hasValidToken || !containerRef.current) return;

    const map = new mapboxgl.Map({
      accessToken: token,
      container: containerRef.current,
      style: "mapbox://styles/mapbox/streets-v12",
      center: HCM,
      zoom: 11,
    });
    mapRef.current = map;
    map.addControl(new mapboxgl.NavigationControl());

    const marker = new mapboxgl.Marker({ color: "#e63946" })
      .setLngLat(HCM)
      .addTo(map);
    markerRef.current = marker;

    const geocoder = new MapboxGeocoder({
      accessToken: token,
      mapboxgl,
      marker: false,
      placeholder: "Tìm địa điểm...",
    });
    map.addControl(geocoder, "top-left");

    function handleGeocoderResult(event) {
      if (!event.result?.center) return;
      const [lng, lat] = event.result.center;
      marker.setLngLat([lng, lat]);
      callbackRef.current?.({ lng, lat });
    }
    geocoder.on("result", handleGeocoderResult);

    function selectPoint(event) {
      const { lng, lat } = event.lngLat;
      marker.setLngLat([lng, lat]);
      callbackRef.current?.({ lng, lat });
    }
    map.on("click", selectPoint);

    return () => {
      geocoder.off("result", handleGeocoderResult);
      map.off("click", selectPoint);
      marker.remove();
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, [hasValidToken, token]);

  if (!hasValidToken) {
    return (
      <p className="api-status is-error" role="alert">
        Chưa cấu hình VITE_MAPBOX_TOKEN. Hãy dán Public Access Token của Mapbox vào file .env.local rồi khởi động lại npm run dev.
      </p>
    );
  }

  return (
    <div
      ref={containerRef}
      className="map-container"
      aria-label="Bản đồ chọn vị trí"
    />
  );
}

export default MapView;
