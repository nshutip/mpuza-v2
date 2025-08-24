// pages/patient/FindInstitutions.jsx
import React, { useState, useEffect } from "react";
import InstitutionMap from "./InstitutionMap";
import axiosInstance from "../../utils/axiosInstance";
import styles from "../../styles/Dashboard.module.css";

export default function FindInstitutions() {
  const [institutions, setInstitutions] = useState([]);
  const [center, setCenter] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        setCenter({ lat: latitude, lng: longitude });

        try {
          const res = await axiosInstance.get("/institutions/nearby", {
            params: { lat: latitude, lng: longitude, radius: 15 },
          });
          setInstitutions(res.data);
        } catch (error) {
          console.error("Error fetching institutions:", error);
        } finally {
          setLoading(false);
        }
      },
      (err) => {
        console.error("Geolocation error:", err);
        setLoading(false);
      },
      { enableHighAccuracy: true }
    );
  }, []);

  if (loading) {
    return (
      <div className={styles.loadingState}>
        <div className={styles.loader}></div>
        <p>Fetching location...</p>
      </div>
    );
  }

  return (
    <div className={styles.institutionsContainer}>
      <h2>Nearby Medical Institutions</h2>
      {institutions.length === 0 ? (
        <div className={styles.emptyState}>
          <p className={styles.emptyStateText}>No nearby medical institutions found</p>
          <p className={styles.emptyStateSubtext}>Try expanding your search radius or check back later</p>
        </div>
      ) : (
        <div className={styles.institutionsContent}>
          <InstitutionMap institutions={institutions} center={center} />
          <div className={styles.institutionsList}>
            <h3>Institutions Near You</h3>
            <ul>
              {institutions.map((inst) => (
                <li key={inst.id} className={styles.institutionItem}>
                  <span className={styles.institutionName}>{inst.name}</span>
                  <span className={styles.institutionDistance}>
                    {inst.distance != null ? inst.distance.toFixed(1) : "N/A"} km away
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
