"""
BirdCLEF 2024 — Convert PyTorch models to ONNX for React Native inference.

This script:
1. Reconstructs the BirdModel architecture (MobileNetV3 + AttentionPool)
2. Loads each fold's .pt weights
3. Exports to ONNX format
4. Converts class_thresholds.npy to JSON
5. Generates species_labels.json from submission.csv

Usage:
    python scripts/convert_model.py
"""

import os
import sys
import json
import numpy as np
import torch
import torch.nn as nn

# ── Attempt to import timm (required for backbone) ──
try:
    import timm
except ImportError:
    print("ERROR: 'timm' is not installed. Install it with: pip install timm==0.9.16")
    sys.exit(1)

# ─────────────────────────────────────────────────────────
# Configuration (must match training exactly)
# ─────────────────────────────────────────────────────────
NUM_CLASSES     = 182
BACKBONE        = 'mobilenetv3_large_100'
DROP_RATE       = 0.3
DROP_PATH_RATE  = 0.2
N_MELS          = 64
SR              = 32000
SEGMENT_SECS    = 5
HOP_LENGTH      = 320

# Paths
SCRIPT_DIR  = os.path.dirname(os.path.abspath(__file__))
PROJECT_DIR = os.path.dirname(SCRIPT_DIR)
OUTPUT_DIR  = os.path.join(PROJECT_DIR, 'onnx_export')

os.makedirs(OUTPUT_DIR, exist_ok=True)


# ─────────────────────────────────────────────────────────
# Model Architecture (exact replica from notebook)
# ─────────────────────────────────────────────────────────
class AttentionPool(nn.Module):
    """Learnable temporal attention pooling over CNN feature sequence."""

    def __init__(self, in_dim: int):
        super().__init__()
        self.attn = nn.Sequential(
            nn.Linear(in_dim, 128), nn.Tanh(), nn.Linear(128, 1))

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        # x: (B, T, C)
        w = torch.softmax(self.attn(x), dim=1)  # (B, T, 1)
        return (x * w).sum(dim=1)               # (B, C)


class BirdModel(nn.Module):
    def __init__(self, num_classes: int = NUM_CLASSES):
        super().__init__()
        self.backbone = timm.create_model(
            BACKBONE, pretrained=False,
            in_chans=1, num_classes=0, global_pool='',
            drop_rate=DROP_RATE,
            drop_path_rate=DROP_PATH_RATE)
        feat_dim = self.backbone.num_features
        self.pool = AttentionPool(feat_dim)
        self.head = nn.Sequential(
            nn.LayerNorm(feat_dim),
            nn.Dropout(DROP_RATE),
            nn.Linear(feat_dim, num_classes))

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        # x: (B, 1, F, T)  — mel spectrogram
        feat = self.backbone(x)             # (B, C, H, W)
        feat = feat.mean(dim=2)             # (B, C, W) — avg over freq
        feat = feat.permute(0, 2, 1)        # (B, W, C)
        feat = self.pool(feat)              # (B, C)
        return self.head(feat)              # (B, num_classes)


# ─────────────────────────────────────────────────────────
# Convert each fold model to ONNX
# ─────────────────────────────────────────────────────────
def convert_fold(fold: int):
    """Convert a single fold model from .pt to .onnx"""
    pt_path = os.path.join(PROJECT_DIR, f'model_fold{fold}.pt')
    onnx_path = os.path.join(OUTPUT_DIR, f'model_fold{fold}.onnx')

    if not os.path.exists(pt_path):
        print(f"  [SKIP] model_fold{fold}.pt not found")
        return False

    print(f"  Loading model_fold{fold}.pt...")
    model = BirdModel()
    state_dict = torch.load(pt_path, map_location='cpu', weights_only=True)
    model.load_state_dict(state_dict)
    model.eval()

    # Time frames = (SR * SEGMENT_SECS) / HOP_LENGTH + 1
    time_frames = (SR * SEGMENT_SECS) // HOP_LENGTH + 1  # 501
    dummy_input = torch.randn(1, 1, N_MELS, time_frames)

    print(f"  Exporting to ONNX... (input shape: {dummy_input.shape})")
    torch.onnx.export(
        model,
        dummy_input,
        onnx_path,
        export_params=True,
        opset_version=13,
        do_constant_folding=True,
        input_names=['mel_spectrogram'],
        output_names=['logits'],
        dynamic_axes={
            'mel_spectrogram': {0: 'batch_size'},
            'logits': {0: 'batch_size'}
        }
    )

    # Verify file size
    size_mb = os.path.getsize(onnx_path) / (1024 * 1024)
    print(f"  ✅ Saved: {onnx_path} ({size_mb:.1f} MB)")
    return True


def convert_thresholds():
    """Convert class_thresholds.npy to JSON"""
    npy_path = os.path.join(PROJECT_DIR, 'class_thresholds.npy')
    json_path = os.path.join(OUTPUT_DIR, 'thresholds.json')

    if not os.path.exists(npy_path):
        print("  [SKIP] class_thresholds.npy not found")
        return

    thresholds = np.load(npy_path).tolist()
    with open(json_path, 'w') as f:
        json.dump(thresholds, f)

    print(f"  ✅ Saved: {json_path} ({len(thresholds)} thresholds)")


def generate_species_labels():
    """Generate species_labels.json from submission.csv header"""
    csv_path = os.path.join(PROJECT_DIR, 'submission.csv')
    json_path = os.path.join(OUTPUT_DIR, 'species_labels.json')

    if not os.path.exists(csv_path):
        print("  [SKIP] submission.csv not found")
        return

    with open(csv_path, 'r') as f:
        header = f.readline().strip().split(',')

    # Remove 'row_id' column, keep species codes
    species_codes = [col for col in header if col != 'row_id']

    # Map species codes to readable names (BirdCLEF 2024 Western Ghats species)
    species_name_map = {
        "asbfly": "Asian Brown Flycatcher",
        "ashdro1": "Ashy Drongo",
        "ashpri1": "Ashy Prinia",
        "ashwoo2": "Ashy Woodswallow",
        "asikoe2": "Asian Koel",
        "asiope1": "Asian Openbill",
        "aspfly1": "Asian Paradise Flycatcher",
        "aspswi1": "Asian Palm Swift",
        "barfly1": "Bar-winged Flycatcher-shrike",
        "barswa": "Barn Swallow",
        "bcnher": "Black-crowned Night Heron",
        "bkcbul1": "Black-crested Bulbul",
        "bkrfla1": "Black-rumped Flameback",
        "bkskit1": "Black-winged Stilt",
        "bkwsti": "Black-winged Stilt",
        "bladro1": "Black Drongo",
        "blaeag1": "Black Eagle",
        "blakit1": "Black Kite",
        "blhori1": "Blue-headed Rock Thrush",  
        "blnmon1": "Blue-naped Monarch",
        "blrwar1": "Blyth's Reed Warbler",
        "bncwoo3": "Brown-capped Woodpecker",
        "brakit1": "Brahminy Kite",
        "brasta1": "Brahminy Starling",
        "brcful1": "Brown-cheeked Fulvetta",
        "brfowl1": "Brown Fish Owl",
        "brnhao1": "Brown Hawk-Owl",
        "brnshr": "Brown Shrike",
        "brodro1": "Bronzed Drongo",
        "brwjac1": "Bronze-winged Jacana",
        "brwowl1": "Brown Wood Owl",
        "btbeat1": "Blue-throated Barbet",
        "bwfshr1": "Brown-winged Flycatcher-shrike",  
        "categr": "Cattle Egret",
        "chbeat1": "Chestnut-headed Bee-eater",
        "cohcuc1": "Common Hawk-Cuckoo",
        "comfla1": "Common Flameback",
        "comgre": "Common Greenshank",
        "comior1": "Common Iora",
        "comkin1": "Common Kingfisher",
        "commoo3": "Common Moorhen",
        "commyn": "Common Myna",
        "compea": "Common Peafowl",
        "comros": "Common Rosefinch",
        "comsan": "Common Sandpiper",
        "comtai1": "Common Tailorbird",
        "copbar1": "Coppersmith Barbet",
        "crbsun2": "Crimson-backed Sunbird",
        "cregos1": "Crestless Fireback",
        "crfbar1": "Crested Serpent Eagle",
        "crseag1": "Crested Serpent Eagle",
        "dafbab1": "Dark-fronted Babbler",
        "darter2": "Oriental Darter",
        "eaywag1": "Eastern Yellow Wagtail",
        "emedov2": "Emerald Dove",
        "eucdov": "Eurasian Collared Dove",
        "eurbla2": "Eurasian Blackbird",
        "eurcoo": "Eurasian Coot",
        "forwag1": "Forest Wagtail",
        "gargan": "Garganey",
        "gloibi": "Glossy Ibis",
        "goflea1": "Gold-fronted Leafbird",
        "graher1": "Gray Heron",
        "grbeat1": "Green Bee-eater",
        "grecou1": "Greater Coucal",
        "greegr": "Great Egret",
        "grefla1": "Greater Flameback",
        "grehor1": "Green Imperial Pigeon",
        "grejun2": "Gray Junglefowl",
        "grenig1": "Greenish Warbler",
        "grewar3": "Green Warbler",
        "grnsan": "Green Sandpiper",
        "grnwar1": "Greenish Warbler",
        "grtdro1": "Greater Racket-tailed Drongo",
        "gryfra": "Gray Francolin",
        "grynig2": "Gray Nightjar",
        "grywag": "Gray Wagtail",
        "gybpri1": "Gray-breasted Prinia",
        "gyhcaf1": "Gray-headed Canary Flycatcher",
        "heswoo1": "Heart-spotted Woodpecker",
        "hoopoe": "Eurasian Hoopoe",
        "houcro1": "House Crow",
        "houspa": "House Sparrow",
        "inbrob1": "Indian Robin",
        "indpit1": "Indian Pitta",
        "indrob1": "Indian Robin",
        "indrol2": "Indian Roller",
        "indtit1": "Indian Tit",
        "ingori1": "Indian Golden Oriole",
        "inpher1": "Indian Peafowl",
        "insbab1": "Indian Scimitar Babbler",
        "insowl1": "Indian Scops Owl",
        "integr": "Intermediate Egret",
        "isbduc1": "Indian Spot-billed Duck",
        "jerbus2": "Jerdon's Bushlark",
        "junbab2": "Jungle Babbler",
        "junmyn1": "Jungle Myna",
        "junowl1": "Jungle Owlet",
        "kenplo1": "Kentish Plover",
        "kerlau2": "Kerala Laughingthrush",
        "labcro1": "Large-billed Crow",
        "laudov1": "Laughing Dove",
        "lblwar1": "Large-billed Leaf Warbler",
        "lesyel1": "Lesser Yellowlegs",
        "lewduc1": "Lesser Whistling Duck",
        "lirplo": "Little Ringed Plover",
        "litegr": "Little Egret",
        "litgre1": "Little Grebe",
        "litspi1": "Little Spiderhunter",
        "litswi1": "Little Swift",
        "lobsun2": "Loten's Sunbird",
        "maghor2": "Malabar Gray Hornbill",
        "malpar1": "Malabar Parakeet",
        "maltro1": "Malabar Trogon",
        "malwoo1": "Malabar Woodshrike",
        "marsan": "Marsh Sandpiper",
        "mawthr1": "Malabar Whistling Thrush",
        "moipig1": "Mountain Imperial Pigeon",
        "nilfly2": "Nilgiri Flycatcher",
        "niwpig1": "Nilgiri Wood Pigeon",
        "nutman": "Nutmeg Mannikin",
        "orihob2": "Oriental Honey Buzzard",
        "oripip1": "Olive-backed Pipit",
        "pabflo1": "Pale-billed Flowerpecker",
        "paisto1": "Painted Stork",
        "piebus1": "Pied Bushchat",
        "piekin1": "Pied Kingfisher",
        "placuc3": "Plaintive Cuckoo",
        "plaflo1": "Plain Flowerpecker",
        "plapri1": "Plain Prinia",
        "plhpar1": "Plum-headed Parakeet",
        "pomgrp2": "Pompadour Green Pigeon",
        "purher1": "Purple Heron",
        "pursun3": "Purple Sunbird",
        "pursun4": "Purple-rumped Sunbird",
        "purswa3": "Purple Swamphen",
        "putbab1": "Puff-throated Babbler",
        "redspu1": "Red Spurfowl",
        "rerswa1": "Red-rumped Swallow",
        "revbul": "Red-vented Bulbul",
        "rewbul": "Red-whiskered Bulbul",
        "rewlap1": "Red-wattled Lapwing",
        "rocpig": "Rock Pigeon",
        "rorpar": "Rose-ringed Parakeet",
        "rossta2": "Rosy Starling",
        "rufbab3": "Rufous Babbler",
        "ruftre2": "Rufous Treepie",
        "rufwoo2": "Rufous Woodpecker",
        "rutfly6": "Rusty-tailed Flycatcher",
        "sbeowl1": "Spot-bellied Eagle-Owl",
        "scamin3": "Scaly-breasted Munia",
        "shikra1": "Shikra",
        "smamin1": "Small Minivet",
        "sohmyn1": "Southern Hill Myna",
        "spepic1": "Speckled Piculet",
        "spodov": "Spotted Dove",
        "spoowl1": "Spotted Owlet",
        "sqtbul1": "Square-tailed Bulbul",
        "stbkin1": "Stork-billed Kingfisher",
        "sttwoo1": "Streak-throated Woodpecker",
        "thbwar1": "Thick-billed Warbler",
        "tibfly3": "Tickell's Blue Flycatcher",
        "tilwar1": "Tawny-bellied Babbler",
        "vefnut1": "Velvet-fronted Nuthatch",
        "vehpar1": "Vernal Hanging Parrot",
        "wbbfly1": "White-bellied Blue Flycatcher",
        "wemhar1": "Western Marsh Harrier",
        "whbbul2": "White-browed Bulbul",
        "whbsho3": "White-browed Shrike-Babbler",  
        "whbtre1": "White-bellied Treepie",
        "whbwag1": "White-browed Wagtail",
        "whbwat1": "White-breasted Waterhen",
        "whbwoo2": "White-bellied Woodpecker",
        "whcbar1": "White-cheeked Barbet",
        "whiter2": "White-throated Kingfisher",
        "whrmun": "White-rumped Munia",
        "whtkin2": "White-throated Kingfisher",
        "woosan": "Wood Sandpiper",
        "wynlau1": "Wynaad Laughingthrush",
        "yebbab1": "Yellow-browed Bulbul",
        "yebbul3": "Yellow-browed Bulbul",
        "zitcis1": "Zitting Cisticola",
    }

    # Build ordered labels array + readable names
    labels_data = {
        "codes": species_codes,
        "names": {},
        "count": len(species_codes)
    }

    for code in species_codes:
        if code in species_name_map:
            labels_data["names"][code] = species_name_map[code]
        else:
            # Format unknown codes: "asbfly" -> "Asbfly"
            labels_data["names"][code] = code.replace('1', '').replace('2', '').replace('3', '').replace('4', '').capitalize()

    with open(json_path, 'w') as f:
        json.dump(labels_data, f, indent=2)

    print(f"  ✅ Saved: {json_path} ({len(species_codes)} species)")


# ─────────────────────────────────────────────────────────
# Main
# ─────────────────────────────────────────────────────────
if __name__ == '__main__':
    print("=" * 60)
    print("BirdCLEF 2024 — Model Conversion Pipeline")
    print("=" * 60)

    print("\n[1/3] Converting fold models to ONNX...")
    converted = 0
    for fold in range(3):
        if convert_fold(fold):
            converted += 1
    print(f"  Converted {converted}/3 fold models.\n")

    print("[2/3] Converting class thresholds...")
    convert_thresholds()

    print("\n[3/3] Generating species labels...")
    generate_species_labels()

    print("\n" + "=" * 60)
    print(f"All exports saved to: {OUTPUT_DIR}")
    print("=" * 60)
