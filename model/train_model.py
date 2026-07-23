import tensorflow as tf
from tensorflow.keras.preprocessing.image import ImageDataGenerator
from tensorflow.keras.layers import Conv2D, MaxPooling2D, Flatten, Dense, Dropout
from tensorflow.keras.models import Sequential
from tensorflow.keras.callbacks import EarlyStopping

# -----------------------------
# PATHS
# -----------------------------
train_path = "../dataset/train"
val_path = "../dataset/val"
test_path = "../dataset/test"

# -----------------------------
# DATA GENERATORS
# -----------------------------
train_gen = ImageDataGenerator(
    rescale=1./255,
    rotation_range=10,
    zoom_range=0.1,
    horizontal_flip=True
)

val_gen = ImageDataGenerator(rescale=1./255)
test_gen = ImageDataGenerator(rescale=1./255)

train_data = train_gen.flow_from_directory(
    train_path,
    target_size=(128,128),
    batch_size=4,
    class_mode='categorical'
)

val_data = val_gen.flow_from_directory(
    val_path,
    target_size=(128,128),
    batch_size=4,
    class_mode='categorical'
)

test_data = test_gen.flow_from_directory(
    test_path,
    target_size=(128,128),
    batch_size=4,
    class_mode='categorical',
    shuffle=False   # IMPORTANT for correct metrics
)


model = Sequential([
    Conv2D(32, (3,3), activation='relu', input_shape=(128,128,3)),
    MaxPooling2D(2,2),

    Conv2D(64, (3,3), activation='relu'),
    MaxPooling2D(2,2),

    Conv2D(128, (3,3), activation='relu'),
    MaxPooling2D(2,2),

    Flatten(),

    Dense(128, activation='relu'),
    Dropout(0.5),

    Dense(4, activation='softmax')
])

# -----------------------------
# COMPILE
# -----------------------------
model.compile(
    optimizer=tf.keras.optimizers.Adam(learning_rate=0.001),
    loss='categorical_crossentropy',
    metrics=['accuracy']
)

# -----------------------------
# EARLY STOPPING
# -----------------------------
early_stop = EarlyStopping(
    monitor='val_loss',
    patience=5,
    restore_best_weights=True
)

print("\n🚀 Training Started...\n")

# -----------------------------
# TRAIN
# -----------------------------
history = model.fit(
    train_data,
    validation_data=val_data,
    epochs=30,
    callbacks=[early_stop]
)

# -----------------------------
# TEST
# -----------------------------
print("\n🎯 Evaluating on Test Data...\n")

loss, accuracy = model.evaluate(test_data)

print(f"\n✅ Test Accuracy: {round(accuracy*100,2)} %")

# -----------------------------
# METRICS CALCULATION 🔥
# -----------------------------
from sklearn.metrics import classification_report, confusion_matrix, accuracy_score
import numpy as np

print("\n📊 Calculating Detailed Metrics...\n")

# True labels
Y_true = test_data.classes

# Predictions
Y_pred = model.predict(test_data)
Y_pred_classes = np.argmax(Y_pred, axis=1)

# Class names
class_names = list(test_data.class_indices.keys())

# Accuracy
acc = accuracy_score(Y_true, Y_pred_classes)
print(f"\n✅ Accuracy (Sklearn): {round(acc*100,2)} %")

# Classification report
print("\n📊 Precision, Recall, F1-score:\n")
print(classification_report(Y_true, Y_pred_classes, target_names=class_names))

# Confusion matrix
print("\n📊 Confusion Matrix:\n")
print(confusion_matrix(Y_true, Y_pred_classes))

# -----------------------------
# SAVE
# -----------------------------
model.save("stenosis_model.h5")

print("\n🔥 MODEL TRAINED + SAVED SUCCESSFULLY")