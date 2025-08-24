// components/patient/InstitutionMap.jsx
import { GoogleMap, Marker, useLoadScript } from "@react-google-maps/api";

export default function InstitutionMap({ institutions, center }) {
  const { isLoaded } = useLoadScript({
    googleMapsApiKey: process.env.REACT_APP_GOOGLE_MAPS_API_KEY,
  });

  if (!isLoaded) return <div>Loading map...</div>;

  return (
    <GoogleMap
      zoom={14}
      center={center}
      mapContainerStyle={{ width: "100%", height: "400px" }}
    >
      {institutions.map((inst) => (
        <Marker
          key={inst.id}
          position={{
            lat: parseFloat(inst.latitude),
            lng: parseFloat(inst.longitude),
          }}
          title={`${inst.name} (${inst.distance.toFixed(1)} km)`}
        />
      ))}
    </GoogleMap>
  );
}
