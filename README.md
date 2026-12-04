# Mexican Cat Studio — MossImage(AIO)



[🇷🇺 Русская версия (README.ru.md)](README.ru.md)



**MossImage(AIO)** is an all-in-one custom node for [ComfyUI](https://github.com/comfyanonymous/ComfyUI) built around the **MOSS-Image** architecture. It consolidates model loading (Diffusion & GGUF), LoRA management, visual aspect-ratio sizing, 42 prompt style presets, Qwen LLM prompt expansion and vision captioning, SLG / Flow Shift controls, SeedVR2 upscaling, procedural film grain, before/after comparison, and live hardware telemetry into a single compact interface.



---



## Features



* **Unified Model & LoRA Loading:** Supports standard `.safetensors` diffusion models and quantized `.gguf` weights for both UNET and CLIP (`Qwen` / `MOSS`), `flux2-vae` or `Baked / Auto` VAE, a dedicated Turbo LoRA slot, and 3 toggleable LoRA slots with automatic trigger-word extraction from `.safetensors` metadata.

* **Interactive Aspect-Ratio & Resolution Grid:** Configure target megapixels (`MPX`), batch size, aspect-ratio presets (`1:1` through `21:9`, or `Custom`), and dimension multiples (`8`, `16`, `32`, `64`), or drag the canvas frame edges directly.

* **Built-in Prompt Styles & Qwen LLM Assistant:**

&#x20; * **42 one-click style presets** (photography, lighting schemes, analog film, illustration, 3D, architectural blueprints, and more).

&#x20; * **✨ LLM Prompt Enhancer:** Expands short ideas (in Russian or English) into detailed English prompts using a loaded Qwen / LLM text encoder.

&#x20; * **✨ Vision Reference Captioning:** Upload or drag-and-drop a reference image to generate a descriptive prompt.

* **Advanced Sampling Controls:** Sampler and scheduler selection, `Steps`, `CFG`, `Denoise`, **SLG (Skip Layer Guidance)** for DiT double/single blocks, and **Flow Shift** (`ModelSamplingAuraFlow`).

* **Post-Processing & Upscaling:**

&#x20; * **SeedVR2 Upscaler:** Integrated native SeedVR2 upscaling pipeline (supports both inline execution and post-generation upscaling via the `⚡ Upscale` button).

&#x20; * **Procedural Film Grain:** Perlin noise grain with adjustable intensity, scale, color temperature shift, and vignette.

* **Preview, Comparison & Flexible Output:**

&#x20; * Live sampling preview, saved output preview, and an interactive **Before / After** split slider.

&#x20; * Configurable file format (`PNG`, `JPG`, `WEBP`), save mode (`Save` / `Preview`), filename tags (date, model, seed), and embedded generation metadata (`parameters` + `aio_studio_state`).

&#x20; * **10 standard ComfyUI outputs:** `IMAGE`, `RAW IMAGE`, `CONDITION`, `LATENT`, `MASK`, `VAE`, `CLIP`, `MODEL`, `STRING`, and `SEED`.

* **Live Hardware Monitor & Localization:** Real-time VRAM, RAM, GPU, and CPU bars, temperature/power readout, peak VRAM tracker, one-click `Free VRAM` / `Free RAM`, 11 built-in `ⓘ` node tooltips, 6 color themes, and 3 UI languages (**Русский**, **English**, **中文**).



---



## Screenshots



> Place a screenshot of the node interface at `docs/screenshots/preview.png` and uncomment the line below before publishing:

> `![MossImage(AIO) Interface](docs/screenshots/preview.png)`



---



## Requirements



* **ComfyUI:** Recent build with `FLUX2` / `QWEN_IMAGE` latent and CLIP support (2025–2026 releases).

* **Python:** 3.10 or newer (bundled with ComfyUI).

* **Hardware:** NVIDIA GPU with CUDA recommended (CPU fallback is supported for core tensor operations; `nvidia-smi` is optional for GPU temperature/power telemetry).



### Python Dependencies (`requirements.txt`)



* `gguf>=0.10.0` — required for loading quantized `.gguf` diffusion models and text encoders.

* `psutil>=5.9.0` — used for CPU and system RAM telemetry in the built-in hardware monitor.



*(PyTorch, NumPy, Pillow, aiohttp, Transformers, and SentencePiece are provided by the base ComfyUI environment.)*



---



## Installation



### Method 1: ComfyUI Manager (Recommended after registry listing)

1. Open **ComfyUI Manager** → **Custom Nodes Manager**.

2. Search for **`MossImage(AIO)`** or **`Mexican Cat Studio`**.

3. Click **Install** and restart ComfyUI.



### Method 2: Manual Installation (`git clone`)

1. Navigate to your `ComfyUI/custom_nodes/` directory:

&#x20;  ```bash

&#x20;  cd ComfyUI/custom_nodes

&#x20;  ```

2. Clone this repository:

&#x20;  ```bash

&#x20;  [git clone](https://github.com/StasyanYar/ComfyUI-Mexican_Cat_MossAIO)


&#x20;  ```

3. Install dependencies using the Python environment used by ComfyUI:

&#x20;  * **Standard Python / venv:**

&#x20;    ```bash

&#x20;    pip install -r ComfyUI-Mexican_Cat_MossAIO/requirements.txt

&#x20;    ```

&#x20;  * **ComfyUI Portable (Windows):**

&#x20;    ```bash

&#x20;    .\python_embeded\python.exe -m pip install -r ComfyUI\custom_nodes\ComfyUI-Mexican_Cat_MossAIO\requirements.txt

&#x20;    ```

4. Restart ComfyUI and refresh your browser (`Ctrl + F5`).



---



## Updating



1. Open a terminal inside `ComfyUI/custom_nodes/ComfyUI-Mexican_Cat_MossAIO`.

2. Pull the latest changes and update dependencies:

&#x20;  ```bash

&#x20;  git pull

&#x20;  pip install -r requirements.txt

&#x20;  ```

3. Restart ComfyUI and hard-refresh the browser (`Ctrl + F5`).



---



## Uninstallation



1. Stop ComfyUI.

2. Delete the `ComfyUI/custom_nodes/ComfyUI-Mexican_Cat_MossAIO` folder.

3. Restart ComfyUI.



---



## Required Models



This node is specifically designed for the **MOSS-Image** architecture and enforces compatibility checks before execution:



1. **Diffusion Model (`Model`):** A **MOSS-Image** diffusion model (`.safetensors` placed in `models/diffusion_models/` or `models/unet/`, or `.gguf` placed in the same directories with the `GGUF` checkbox enabled).

2. **Text Encoder (`CLIP`):** A **Qwen** or **MOSS** text encoder (`.safetensors` or `.gguf` placed in `models/text_encoders/` or `models/clip/`).

3. **VAE (`VAE`):** **`flux2-vae`** (placed in `models/vae/`) or `Baked / Auto` if the checkpoint includes an integrated VAE.

4. **Optional LoRAs (`Turbo LoRA` / `LoRAs`):** Compatible MOSS-Image LoRA files placed in `models/loras/`.



---



## Optional Features: SeedVR2 & LLM



* **SeedVR2 Upscaling:** Requires native SeedVR2 nodes (`comfy_extras.nodes_seedvr2`) in your ComfyUI installation, along with a `seedvr2_...` model in `models/diffusion_models/` and a compatible VAE. If SeedVR2 is not installed, standard generation continues to work normally.

* **LLM Prompt Enhancement & Vision Description:** Uses ComfyUI's built-in `TextGenerateV2` (`comfy_extras.nodes_llm`) together with the Qwen / LLM encoder selected in the `CLIP` dropdown. Models without text-generation capability will display a clear warning when clicking `✨ LLM` or `✨ Describe`.



---



## Usage



1. Double-click the ComfyUI canvas and search for **`MossImage(AIO)`** (or find it under **`Mexican Cat Studio`**).

2. Select your **MOSS-Image Model**, **Qwen/MOSS CLIP**, and **flux2-vae** in the first column, then adjust `MPX` and aspect ratio.

3. Configure `Sampler`, `Scheduler`, `Steps`, `CFG`, and optional modules (`Film Grain`, `SeedVR2`, `SLG`, `Flow Shift`) in the second column.

4. Enter your prompt (or use **Styles** / **✨ LLM** / **Reference → ✨ Describe**) in the third column and click **`▶ Generate Image`**.

5. Use the 10 output sockets on the right (`IMAGE`, `RAW IMAGE`, `CONDITION`, `LATENT`, `MASK`, `VAE`, `CLIP`, `MODEL`, `STRING`, `SEED`) to chain downstream ComfyUI nodes if needed.



---



## Known Limitations



* **Architecture Scope:** Designed exclusively for **MOSS-Image** (`moss` model + `qwen`/`moss` CLIP + `flux2-vae`). SD 1.5, SDXL, and Flux.1 checkpoints are rejected by validation checks.

* **Background GPU Tasks:** Triggering `SeedVR2`, `LLM`, or `Free RAM` while ComfyUI is actively executing a queued prompt is blocked (`HTTP 409`) to prevent VRAM conflicts or unintended model unloading.

* **Multi-GPU Telemetry:** Detailed temperature and power metrics rely on `nvidia-smi`; non-NVIDIA GPUs display PyTorch/system memory and CPU usage only.



---



## Troubleshooting



* **`GGUF module unavailable`:** Run `pip install gguf` in your ComfyUI Python environment and restart ComfyUI.

* **`Selected model is not a MOSS-Image architecture`:** Ensure the model filename contains `moss`, the CLIP filename contains `qwen` or `moss`, and the VAE is `flux2-vae` (or `Baked / Auto`).

* **Out of Memory (VRAM):** Enable `GGUF` quantized models, lower `MPX` or `Batch`, reduce `SeedVR2 Tile` size (e.g., `512`), or enable `Clear cache -> VRAM`.

* **UI looks cached after updating:** Press `Ctrl + F5` in your browser to clear cached JavaScript modules.



---



## Acknowledgments & Third-Party Licenses



* **Mexican Cat Studio — MossImage(AIO):** Copyright © 2026 Mexican Cat Studio (Stas Yaroshevsky). Licensed under the **Apache License 2.0** (see [`LICENSE`](LICENSE)).

* **GGUF Loader Core (`gguf_core.py`):** Adapted from [ComfyUI-GGUF](https://github.com/city96/ComfyUI-GGUF) by **City96** (Copyright © 2024 City96), licensed under the **Apache License 2.0** (see [`NOTICE`](NOTICE)).



