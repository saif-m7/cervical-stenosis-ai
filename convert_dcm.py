import pydicom
import cv2
import os

# Input base folder (your original DICOM dataset)
input_base = "Dataset"

# Output base folder (PNG dataset)
output_base = "dataset"

splits = ["train", "val", "test"]
grades = ["grade0", "grade1", "grade2", "grade3"]

for split in splits:
    for grade in grades:
        input_folder = os.path.join(input_base, split, grade)
        output_folder = os.path.join(output_base, split, grade)

        os.makedirs(output_folder, exist_ok=True)

        if not os.path.exists(input_folder):
            print(f"Skipping missing folder: {input_folder}")
            continue

        for file in os.listdir(input_folder):
            if file.endswith(".dcm"):
                path = os.path.join(input_folder, file)

                ds = pydicom.dcmread(path)
                img = ds.pixel_array

                # Normalize image
                img = cv2.normalize(img, None, 0, 255, cv2.NORM_MINMAX)
                img = img.astype('uint8')

                new_name = file.replace(".dcm", ".png")
                cv2.imwrite(os.path.join(output_folder, new_name), img)

        print(f"{split} - {grade} done ✅")

print("ALL CONVERSION DONE 🔥")