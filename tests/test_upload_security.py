"""Regression tests for upload handling. The model is replaced with a stub."""
import importlib.util
import io
import tempfile
from pathlib import Path

import cv2
import numpy as np
import pytest
import tensorflow as tf

APP_PATH = Path(__file__).resolve().parent.parent / "backend" / "app.py"


def image(extension=".png"):
    pixels = np.arange(64 * 64 * 3, dtype=np.uint32).reshape(64, 64, 3) % 256
    return cv2.imencode(extension, pixels.astype(np.uint8))[1].tobytes()


class StubModel:
    def __init__(self, upload_root):
        self.upload_root = upload_root
        self.seen = []  # files on disk while predicting

    def predict(self, batch, verbose=0):
        self.seen += [p for p in self.upload_root.rglob("*") if p.is_file()]
        return np.array([[0.1, 0.7, 0.1, 0.1]])


@pytest.fixture
def setup(monkeypatch, tmp_path):
    """Run the app two folders deep, so that an escape stays inside tmp_path."""
    work = tmp_path / "a" / "b"
    uploads = work / "uploads"
    uploads.mkdir(parents=True)
    monkeypatch.chdir(work)
    monkeypatch.setattr(tempfile, "tempdir", str(uploads))
    model = StubModel(uploads)
    monkeypatch.setattr(tf.keras.models, "load_model", lambda *a, **k: model)
    spec = importlib.util.spec_from_file_location("app_under_test", APP_PATH)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module.app.test_client(), model, tmp_path, uploads


def post(client, *files):
    data = {"files": [(io.BytesIO(content), name) for name, content in files]}
    return client.post("/predict", data=data, content_type="multipart/form-data")


def files_under(folder):
    return [p for p in folder.rglob("*") if p.is_file()]


@pytest.mark.parametrize("name", [
    "../escaped.png",
    "../../escaped.png",
    "..\\..\\escaped.png",
    "ABSOLUTE",
    "sub/dir/escaped.png",
    "name with spaces; $(x).png",
    "\u00fcn\u00efc\u00f6de.png",
    "." * 200 + ".png",
    "x" * 300 + ".png",
])
def test_file_name_never_chooses_the_path(setup, name):
    client, model, root, uploads = setup
    if name == "ABSOLUTE":
        name = str(root / "escaped.png")

    response = post(client, (name, image()))

    assert response.status_code in (200, 415)
    assert files_under(root) == []  # nothing written outside, nothing left over
    for path in model.seen:
        assert path.parent.parent == uploads
        assert len(path.stem) == 32 and int(path.stem, 16) >= 0


@pytest.mark.parametrize("name, content", [
    ("page.html", b"<html></html>"),
    ("script.py", image()),
    ("fake.png", b"not an image"),
    ("tiff_renamed.png", image(".tiff")),
    ("noextension", image()),
])
def test_disallowed_types(setup, name, content):
    client, model, root, _ = setup
    response = post(client, (name, content))
    assert response.status_code == 415
    assert response.get_json() == {"status": "error", "message": "Unsupported file type"}
    assert model.seen == []
    assert files_under(root) == []


@pytest.mark.parametrize("name, extension", [
    ("a.png", ".png"), ("a.JPG", ".jpg"), ("a.jpeg", ".jpg"),
    ("a.bmp", ".bmp"), ("a.webp", ".webp"),
])
def test_normal_uploads(setup, name, extension):
    client, model, root, _ = setup
    response = post(client, (name, image(extension)))
    body = response.get_json()
    assert response.status_code == 200
    assert (body["grade"], body["slices_used"]) == ("Grade 1", 1)
    assert len(model.seen) == 1
    assert files_under(root) == []


def test_bad_file_in_a_batch_is_skipped(setup):
    client, _, root, _ = setup
    response = post(client, ("a.png", image()), ("b.txt", b"x"),
                    ("c.png", image()[:30]))
    assert response.get_json()["slices_used"] == 1
    assert files_under(root) == []


def test_oversized_upload(setup):
    client, model, root, _ = setup
    response = post(client, ("big.png", b"0" * (32 * 1024 * 1024 + 1)))
    assert response.status_code == 413
    assert model.seen == []


def test_only_the_local_frontend_is_allowed_by_cors(setup):
    client = setup[0]
    header = "Access-Control-Allow-Origin"
    assert header not in client.get("/", headers={"Origin": "https://evil.example"}).headers
    allowed = client.get("/", headers={"Origin": "http://localhost:5173"})
    assert allowed.headers[header] == "http://localhost:5173"
