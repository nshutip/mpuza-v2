#!/bin/bash

# Set your timestamp prefix (you can update this manually as needed)
BASE_DIR=$(pwd)
TIMESTAMP_LIST=(
  20250724180755
  20250724180756
  20250724181048
  20250724181049
  20250724181219
  20250724181221
  20250724181222
  20250724181413
  20250724181414
  20250724181415
  20250724181416
  20250724181918
  20250724182023
  20250724182414
  20250724190042
  20250725065158
  20250725091937
  20250725091937
  20250725091939
  20250725093402
)

# Corresponding model/migration base names
NAMES=(
  create-user
  create-platform-admin
  create-institution
  create-institution-staff
  create-specialty
  create-service
  create-institution-service
  create-doctor
  create-doctor-institution
  create-availability
  create-institution-service-doctor
  create-patient
  create-appointment
  create-medical-record
  create-review
  create-doctor-specialty
  create-condition
  create-symptom
  create-symptom-condition
  create-diagnosis-history
)

MODELS=(
  appointment
  availability
  condition
  diagnosishistory
  doctor
  doctorinstitution
  doctorspecialty
  index
  institution
  institutionservice
  institutionservicedoctor
  institutionstaff
  medicalrecord
  patient
  platformAdmin
  review
  service
  specialty
  symptom
  symptomcondition
  user
)

echo "🛠️ Creating migrations and models folders..."
mkdir -p migrations models

# Generate migrations
echo "🚧 Generating migration files..."
for i in "${!NAMES[@]}"; do
  FILE="migrations/${TIMESTAMP_LIST[i]}-${NAMES[i]}.js"
  touch "$FILE"
  echo "// Migration: ${NAMES[i]}" > "$FILE"
  echo "Created: $FILE"
done

# Generate model files
echo "🚧 Generating model files..."
for model in "${MODELS[@]}"; do
  FILE="models/${model}.js"
  touch "$FILE"
  echo "// Model: ${model}" > "$FILE"
  echo "Created: $FILE"
done

echo "✅ Done setting up your backend folders and files."
