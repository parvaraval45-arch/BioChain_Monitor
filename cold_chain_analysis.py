"""
cold_chain_analysis.py
======================
Pulls real drug recall data from the openFDA Enforcement API and performs
cold-chain risk analysis for major pharma/biotech manufacturers.

Outputs:
  - 5 publication-quality charts (saved as PNGs)
  - Summary report printed to console

Usage:
  python3 cold_chain_analysis.py
"""

import time
import requests
import pandas as pd
import numpy as np
import matplotlib
matplotlib.use("Agg")  # headless backend — no display needed
import matplotlib.pyplot as plt
import matplotlib.ticker as mticker
import seaborn as sns
from datetime import datetime
from collections import Counter

# ── Style constants ──────────────────────────────────────────────────────────
NAVY = "#1a4480"
CORAL = "#ef4444"
AMBER = "#f59e0b"
GRAY = "#6b7280"
LIGHT_GRAY = "#e5e7eb"
BLUE = "#3b82f6"
plt.rcParams.update({
    "figure.facecolor": "white",
    "axes.facecolor": "white",
    "axes.edgecolor": LIGHT_GRAY,
    "axes.grid": True,
    "grid.color": LIGHT_GRAY,
    "grid.alpha": 0.5,
    "font.family": "sans-serif",
    "font.size": 10,
    "axes.titlesize": 13,
    "axes.titleweight": "bold",
    "axes.labelsize": 10,
})

# ── Target manufacturers ─────────────────────────────────────────────────────
# We search for these names in the recalling_firm field (case-insensitive)
MANUFACTURERS = [
    "Amgen", "AbbVie", "Roche", "Novartis", "Johnson & Johnson",
    "Pfizer", "Merck", "Bristol-Myers Squibb", "Eli Lilly", "Sanofi",
    "AstraZeneca", "Gilead", "Regeneron", "Biogen", "Moderna",
]

# Companies primarily known for biologics (for biotech highlighting)
BIOTECH_FIRMS = {
    "Amgen", "Regeneron", "Biogen", "Gilead", "Moderna",
    "AbbVie", "Roche", "Bristol-Myers Squibb",
}

# Temperature/cold-chain keywords to flag in reason_for_recall
TEMP_KEYWORDS = [
    "temperature", "cold chain", "storage", "refrigerat", "frozen",
    "stability", "potency", "degradation", "excursion",
]

# Known biologic drug names for biologics vs small-molecule tagging
BIOLOGIC_KEYWORDS = [
    "mab", "umab", "zumab", "ximab", "tinib",  # antibody suffixes
    "vaccine", "insulin", "interferon", "epoetin", "filgrastim",
    "adalimumab", "bevacizumab", "rituximab", "trastuzumab",
    "infliximab", "pembrolizumab", "nivolumab", "denosumab",
    "evolocumab", "blinatumomab", "carfilzomib", "romiplostim",
    "biologic", "biosimilar", "recombinant", "monoclonal",
]


# ═══════════════════════════════════════════════════════════════════════════════
# 1. DATA COLLECTION — Pull from openFDA with pagination
# ═══════════════════════════════════════════════════════════════════════════════

def fetch_fda_recalls(start_date="2020-01-01", end_date="2025-12-31", per_page=100):
    """
    Paginate through the openFDA drug enforcement endpoint.
    Returns a list of raw record dicts.
    """
    base_url = "https://api.fda.gov/drug/enforcement.json"
    all_records = []
    skip = 0

    # First request to get total count
    params = {
        "search": f"report_date:[{start_date} TO {end_date}]",
        "limit": per_page,
        "skip": 0,
    }
    print("Connecting to openFDA Enforcement API...")
    resp = requests.get(base_url, params=params, timeout=30)
    resp.raise_for_status()
    data = resp.json()
    total = data["meta"]["results"]["total"]
    print(f"  Found {total:,} drug recall records ({start_date} to {end_date})")

    # Paginate through all results
    while skip < total:
        params["skip"] = skip
        try:
            resp = requests.get(base_url, params=params, timeout=30)
            if resp.status_code == 429:
                # Rate limited — back off and retry
                print("  Rate limited, waiting 10s...")
                time.sleep(10)
                continue
            resp.raise_for_status()
            page = resp.json()
            results = page.get("results", [])
            if not results:
                break
            all_records.extend(results)
            skip += per_page
            # Progress indicator
            pct = min(100, int(len(all_records) / total * 100))
            print(f"\r  Fetched {len(all_records):,} / {total:,} records ({pct}%)", end="", flush=True)
            # Be polite to the API — small delay between requests
            time.sleep(0.3)
        except requests.exceptions.RequestException as e:
            print(f"\n  API error at skip={skip}: {e}")
            print("  Waiting 5s and retrying...")
            time.sleep(5)
            continue

    print(f"\n  Done. {len(all_records):,} records collected.\n")
    return all_records


# ═══════════════════════════════════════════════════════════════════════════════
# 2. DATA PROCESSING — Clean, tag, and structure
# ═══════════════════════════════════════════════════════════════════════════════

def match_manufacturer(firm_name, manufacturers=MANUFACTURERS):
    """Check if a recalling_firm name matches any of our target manufacturers."""
    firm_lower = firm_name.lower()
    for mfr in manufacturers:
        if mfr.lower() in firm_lower:
            return mfr
    return None


def is_temp_related(reason_text):
    """Check if a recall reason contains temperature/cold-chain keywords."""
    reason_lower = reason_text.lower()
    return any(kw in reason_lower for kw in TEMP_KEYWORDS)


def is_biologic(product_desc, reason_text):
    """Tag whether a product is likely a biologic based on keywords."""
    combined = (product_desc + " " + reason_text).lower()
    return any(kw in combined for kw in BIOLOGIC_KEYWORDS)


def process_records(raw_records):
    """
    Convert raw API records into a clean DataFrame with derived columns.
    """
    rows = []
    for rec in raw_records:
        firm = rec.get("recalling_firm", "")
        reason = rec.get("reason_for_recall", "")
        product = rec.get("product_description", "")
        classification = rec.get("classification", "Unknown")
        report_date_str = rec.get("report_date", "")

        # Parse report_date (format: YYYYMMDD)
        try:
            report_date = datetime.strptime(report_date_str, "%Y%m%d")
        except (ValueError, TypeError):
            report_date = None

        rows.append({
            "firm_raw": firm,
            "manufacturer": match_manufacturer(firm),
            "classification": classification,
            "reason": reason,
            "product": product,
            "report_date": report_date,
            "is_temp_related": is_temp_related(reason),
            "is_biologic": is_biologic(product, reason),
            "year": report_date.year if report_date else None,
            "quarter": f"{report_date.year}-Q{(report_date.month - 1) // 3 + 1}" if report_date else None,
        })

    df = pd.DataFrame(rows)
    print(f"Processed {len(df):,} records")
    print(f"  Matched to target manufacturers: {df['manufacturer'].notna().sum():,}")
    print(f"  Temperature-related recalls: {df['is_temp_related'].sum():,}")
    print(f"  Biologic products: {df['is_biologic'].sum():,}")
    print()
    return df


# ═══════════════════════════════════════════════════════════════════════════════
# 3. ANALYSIS — Per-manufacturer metrics and risk scoring
# ═══════════════════════════════════════════════════════════════════════════════

def compute_manufacturer_metrics(df):
    """
    For each target manufacturer, compute:
      - total recalls
      - recalls per year
      - severity distribution (Class I/II/III %)
      - temperature-related recall %
      - average days between recalls
    """
    # Work with matched records only
    matched = df[df["manufacturer"].notna()].copy()
    if matched.empty:
        print("WARNING: No records matched target manufacturers.")
        return pd.DataFrame()

    # Date range for annualizing
    date_range_years = max(1, (matched["report_date"].max() - matched["report_date"].min()).days / 365.25)

    metrics = []
    for mfr in MANUFACTURERS:
        mfr_df = matched[matched["manufacturer"] == mfr]
        total = len(mfr_df)
        if total == 0:
            continue

        # Severity distribution
        sev = mfr_df["classification"].value_counts()
        class1_pct = sev.get("Class I", 0) / total * 100
        class2_pct = sev.get("Class II", 0) / total * 100
        class3_pct = sev.get("Class III", 0) / total * 100

        # Temperature-related %
        temp_pct = mfr_df["is_temp_related"].sum() / total * 100

        # Recalls per year
        recalls_per_year = total / date_range_years

        # Average days between consecutive recalls
        dates_sorted = mfr_df["report_date"].dropna().sort_values()
        if len(dates_sorted) > 1:
            gaps = dates_sorted.diff().dropna().dt.days
            avg_gap_days = gaps.mean()
        else:
            avg_gap_days = 365  # default for single-recall manufacturers

        # Number of unique manufacturing sites (proxy for concentration)
        unique_sites = mfr_df["firm_raw"].nunique()

        metrics.append({
            "manufacturer": mfr,
            "total_recalls": total,
            "recalls_per_year": round(recalls_per_year, 1),
            "class1_pct": round(class1_pct, 1),
            "class2_pct": round(class2_pct, 1),
            "class3_pct": round(class3_pct, 1),
            "temp_related_pct": round(temp_pct, 1),
            "avg_gap_days": round(avg_gap_days, 0),
            "unique_sites": unique_sites,
            "is_biotech": mfr in BIOTECH_FIRMS,
        })

    metrics_df = pd.DataFrame(metrics).sort_values("total_recalls", ascending=False)
    return metrics_df


def compute_risk_scores(metrics_df):
    """
    Composite risk score (0–10):
      0.30 × recall_frequency (normalized)
      0.25 × severity_score (weighted Class I=1.0, II=0.5, III=0.1)
      0.20 × temp_recall_pct (normalized)
      0.15 × manufacturing_concentration (1/unique_sites, normalized)
      0.10 × recurrence_rate (1/avg_gap_days, normalized)
    """
    if metrics_df.empty:
        return metrics_df

    df = metrics_df.copy()

    def normalize(series):
        mn, mx = series.min(), series.max()
        if mx == mn:
            return pd.Series(0.5, index=series.index)
        return (series - mn) / (mx - mn)

    # Component scores
    freq_score = normalize(df["recalls_per_year"])
    severity_score = normalize(
        df["class1_pct"] * 1.0 + df["class2_pct"] * 0.5 + df["class3_pct"] * 0.1
    )
    temp_score = normalize(df["temp_related_pct"])
    # Concentration: fewer sites = higher risk (more concentrated)
    concentration_score = normalize(1 / df["unique_sites"].clip(lower=1))
    # Recurrence: smaller gap = higher risk
    recurrence_score = normalize(1 / df["avg_gap_days"].clip(lower=1))

    df["risk_score"] = (
        0.30 * freq_score
        + 0.25 * severity_score
        + 0.20 * temp_score
        + 0.15 * concentration_score
        + 0.10 * recurrence_score
    ) * 10  # Scale to 0–10

    df["risk_score"] = df["risk_score"].round(2)
    df = df.sort_values("risk_score", ascending=False)
    return df


# ═══════════════════════════════════════════════════════════════════════════════
# 4. VISUALIZATIONS — 5 publication-quality charts
# ═══════════════════════════════════════════════════════════════════════════════

def chart_1_recall_frequency(df, metrics_df):
    """Top 15 manufacturers by recall count — horizontal bar, biotech highlighted."""
    # Use ALL firms (not just our target list) for a broader view
    top_firms = df["firm_raw"].value_counts().head(20)

    # Also show our matched manufacturers
    matched_counts = metrics_df.set_index("manufacturer")["total_recalls"].sort_values(ascending=True)
    if matched_counts.empty:
        matched_counts = top_firms.sort_values(ascending=True).tail(15)

    fig, ax = plt.subplots(figsize=(10, 7))
    colors = [CORAL if name in BIOTECH_FIRMS else NAVY for name in matched_counts.index]
    bars = ax.barh(matched_counts.index, matched_counts.values, color=colors, height=0.6)

    # Value labels on bars
    for bar, val in zip(bars, matched_counts.values):
        ax.text(bar.get_width() + 0.5, bar.get_y() + bar.get_height() / 2,
                str(int(val)), va="center", fontsize=9, color=GRAY)

    ax.set_xlabel("Number of Recalls (2020–2025)")
    ax.set_title("Drug Recalls by Manufacturer", color=NAVY, pad=12)
    ax.spines["top"].set_visible(False)
    ax.spines["right"].set_visible(False)

    # Legend
    from matplotlib.patches import Patch
    legend_elements = [
        Patch(facecolor=CORAL, label="Biotech / Biologics Focus"),
        Patch(facecolor=NAVY, label="Diversified Pharma"),
    ]
    ax.legend(handles=legend_elements, loc="lower right", fontsize=9, framealpha=0.9)

    plt.tight_layout()
    plt.savefig("chart1_recall_frequency.png", dpi=150, bbox_inches="tight")
    plt.close()
    print("  ✓ chart1_recall_frequency.png")


def chart_2_temp_recalls_by_quarter(df):
    """Temperature-related recalls by quarter — line chart."""
    temp_df = df[df["is_temp_related"] & df["quarter"].notna()].copy()
    quarterly = temp_df.groupby("quarter").size().reset_index(name="count")
    quarterly = quarterly.sort_values("quarter")

    # Also get total recalls per quarter for context
    all_quarterly = df[df["quarter"].notna()].groupby("quarter").size().reset_index(name="total")
    merged = quarterly.merge(all_quarterly, on="quarter", how="right").fillna(0)
    merged = merged.sort_values("quarter")
    merged["pct"] = (merged["count"] / merged["total"] * 100).round(1)

    fig, ax1 = plt.subplots(figsize=(11, 5))

    # Bar: total recalls (background context)
    ax1.bar(range(len(merged)), merged["total"], color=LIGHT_GRAY, width=0.6, label="Total Recalls", zorder=1)
    ax1.set_ylabel("Total Recalls", color=GRAY)

    # Line: temp-related count on secondary axis
    ax2 = ax1.twinx()
    ax2.plot(range(len(merged)), merged["count"], color=CORAL, linewidth=2.5, marker="o",
             markersize=6, markerfacecolor="white", markeredgecolor=CORAL, markeredgewidth=2,
             label="Temperature-Related", zorder=3)
    ax2.set_ylabel("Temperature-Related Recalls", color=CORAL)

    ax1.set_xticks(range(len(merged)))
    ax1.set_xticklabels(merged["quarter"], rotation=45, ha="right", fontsize=8)
    ax1.set_title("Temperature-Related Recalls by Quarter (2020–2025)", color=NAVY, pad=12)
    ax1.spines["top"].set_visible(False)
    ax2.spines["top"].set_visible(False)

    # Combined legend
    lines1, labels1 = ax1.get_legend_handles_labels()
    lines2, labels2 = ax2.get_legend_handles_labels()
    ax1.legend(lines1 + lines2, labels1 + labels2, loc="upper left", fontsize=9, framealpha=0.9)

    plt.tight_layout()
    plt.savefig("chart2_temp_recalls_quarterly.png", dpi=150, bbox_inches="tight")
    plt.close()
    print("  ✓ chart2_temp_recalls_quarterly.png")


def chart_3_severity_by_manufacturer(metrics_df):
    """Recall severity by manufacturer — stacked horizontal bar (Class I/II/III)."""
    if metrics_df.empty:
        print("  ✗ chart3 skipped (no data)")
        return

    df = metrics_df.sort_values("total_recalls", ascending=True).copy()

    fig, ax = plt.subplots(figsize=(10, 7))
    y = range(len(df))

    # Stacked bars using actual counts derived from percentages
    c1 = df["class1_pct"] * df["total_recalls"] / 100
    c2 = df["class2_pct"] * df["total_recalls"] / 100
    c3 = df["class3_pct"] * df["total_recalls"] / 100

    ax.barh(y, c1.values, color=CORAL, height=0.6, label="Class I (most serious)")
    ax.barh(y, c2.values, left=c1.values, color=AMBER, height=0.6, label="Class II")
    ax.barh(y, c3.values, left=(c1 + c2).values, color=BLUE, height=0.6, label="Class III")

    ax.set_yticks(y)
    ax.set_yticklabels(df["manufacturer"])
    ax.set_xlabel("Number of Recalls")
    ax.set_title("Recall Severity Distribution by Manufacturer", color=NAVY, pad=12)
    ax.legend(loc="lower right", fontsize=9, framealpha=0.9)
    ax.spines["top"].set_visible(False)
    ax.spines["right"].set_visible(False)

    plt.tight_layout()
    plt.savefig("chart3_severity_by_manufacturer.png", dpi=150, bbox_inches="tight")
    plt.close()
    print("  ✓ chart3_severity_by_manufacturer.png")


def chart_4_risk_score_ranking(metrics_df):
    """Composite risk score ranking — horizontal bar."""
    if metrics_df.empty:
        print("  ✗ chart4 skipped (no data)")
        return

    df = metrics_df.sort_values("risk_score", ascending=True).copy()

    fig, ax = plt.subplots(figsize=(10, 7))

    # Color gradient based on risk score
    norm = plt.Normalize(df["risk_score"].min(), df["risk_score"].max())
    cmap = matplotlib.colors.LinearSegmentedColormap.from_list("risk", [NAVY, AMBER, CORAL])
    colors = [cmap(norm(v)) for v in df["risk_score"]]

    bars = ax.barh(range(len(df)), df["risk_score"].values, color=colors, height=0.6)

    # Value labels
    for bar, val in zip(bars, df["risk_score"].values):
        ax.text(bar.get_width() + 0.1, bar.get_y() + bar.get_height() / 2,
                f"{val:.1f}", va="center", fontsize=9, color=GRAY)

    ax.set_yticks(range(len(df)))
    ax.set_yticklabels(df["manufacturer"])
    ax.set_xlabel("Composite Risk Score (0–10)")
    ax.set_title("Cold Chain Risk Score by Manufacturer", color=NAVY, pad=12)
    ax.set_xlim(0, df["risk_score"].max() * 1.15)
    ax.spines["top"].set_visible(False)
    ax.spines["right"].set_visible(False)

    plt.tight_layout()
    plt.savefig("chart4_risk_score_ranking.png", dpi=150, bbox_inches="tight")
    plt.close()
    print("  ✓ chart4_risk_score_ranking.png")


def chart_5_biologics_vs_small_molecule(df):
    """Biologics vs small-molecule recall comparison — grouped bar."""
    compare_df = df[df["year"].notna()].copy()
    compare_df["year"] = compare_df["year"].astype(int)

    # Group by year and biologic flag
    grouped = compare_df.groupby(["year", "is_biologic"]).size().unstack(fill_value=0)
    grouped.columns = ["Small Molecule", "Biologic"]

    # Also compute temperature-related rates
    temp_grouped = compare_df[compare_df["is_temp_related"]].groupby(["year", "is_biologic"]).size().unstack(fill_value=0)
    temp_grouped.columns = ["SM Temp", "Bio Temp"]

    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(13, 5.5))

    # Left: Total recalls comparison
    x = np.arange(len(grouped))
    w = 0.35
    ax1.bar(x - w / 2, grouped["Small Molecule"], w, color=NAVY, label="Small Molecule")
    ax1.bar(x + w / 2, grouped["Biologic"], w, color=CORAL, label="Biologic")
    ax1.set_xticks(x)
    ax1.set_xticklabels(grouped.index.astype(str))
    ax1.set_ylabel("Number of Recalls")
    ax1.set_title("Total Recalls by Product Type", color=NAVY)
    ax1.legend(fontsize=9, framealpha=0.9)
    ax1.spines["top"].set_visible(False)
    ax1.spines["right"].set_visible(False)

    # Right: Temperature-related rate comparison
    # Calculate temp-related percentage by type per year
    bio_total = compare_df[compare_df["is_biologic"]].groupby("year").size()
    sm_total = compare_df[~compare_df["is_biologic"]].groupby("year").size()
    bio_temp = compare_df[compare_df["is_biologic"] & compare_df["is_temp_related"]].groupby("year").size()
    sm_temp = compare_df[~compare_df["is_biologic"] & compare_df["is_temp_related"]].groupby("year").size()

    years = sorted(compare_df["year"].unique())
    bio_pct = [(bio_temp.get(y, 0) / bio_total.get(y, 1) * 100) for y in years]
    sm_pct = [(sm_temp.get(y, 0) / sm_total.get(y, 1) * 100) for y in years]

    x2 = np.arange(len(years))
    ax2.bar(x2 - w / 2, sm_pct, w, color=NAVY, label="Small Molecule")
    ax2.bar(x2 + w / 2, bio_pct, w, color=CORAL, label="Biologic")
    ax2.set_xticks(x2)
    ax2.set_xticklabels([str(y) for y in years])
    ax2.set_ylabel("Temperature-Related Recall Rate (%)")
    ax2.set_title("Cold Chain Sensitivity by Product Type", color=NAVY)
    ax2.yaxis.set_major_formatter(mticker.PercentFormatter())
    ax2.legend(fontsize=9, framealpha=0.9)
    ax2.spines["top"].set_visible(False)
    ax2.spines["right"].set_visible(False)

    plt.tight_layout()
    plt.savefig("chart5_biologics_vs_small_molecule.png", dpi=150, bbox_inches="tight")
    plt.close()
    print("  ✓ chart5_biologics_vs_small_molecule.png")


# ═══════════════════════════════════════════════════════════════════════════════
# 5. SUMMARY REPORT
# ═══════════════════════════════════════════════════════════════════════════════

def print_summary(df, metrics_df):
    """Print a formatted summary report to console."""
    divider = "═" * 72

    print(f"\n{divider}")
    print("  COLD CHAIN RISK ANALYSIS — SUMMARY REPORT")
    print(f"  Data Source: openFDA Drug Enforcement API")
    print(f"  Generated: {datetime.now().strftime('%Y-%m-%d %H:%M')}")
    print(divider)

    # Overall stats
    total = len(df)
    temp_total = df["is_temp_related"].sum()
    bio_total = df["is_biologic"].sum()
    matched = df["manufacturer"].notna().sum()
    date_min = df["report_date"].min()
    date_max = df["report_date"].max()

    print(f"\n  DATASET OVERVIEW")
    print(f"  {'Total recall records:':.<40} {total:,}")
    print(f"  {'Date range:':.<40} {date_min:%Y-%m-%d} to {date_max:%Y-%m-%d}")
    print(f"  {'Matched to target manufacturers:':.<40} {matched:,} ({matched/total*100:.1f}%)")
    print(f"  {'Temperature-related recalls:':.<40} {temp_total:,} ({temp_total/total*100:.1f}%)")
    print(f"  {'Biologic products:':.<40} {bio_total:,} ({bio_total/total*100:.1f}%)")

    # Severity breakdown
    sev = df["classification"].value_counts()
    print(f"\n  SEVERITY BREAKDOWN (all records)")
    for cls in ["Class I", "Class II", "Class III"]:
        cnt = sev.get(cls, 0)
        print(f"  {'  ' + cls + ':':.<40} {cnt:,} ({cnt/total*100:.1f}%)")

    # Top manufacturers by risk
    if not metrics_df.empty:
        print(f"\n  TOP MANUFACTURERS BY RISK SCORE")
        print(f"  {'Manufacturer':<28} {'Recalls':>8} {'Recall/Yr':>10} {'Temp %':>8} {'Risk':>8}")
        print(f"  {'-'*62}")
        for _, row in metrics_df.head(10).iterrows():
            print(f"  {row['manufacturer']:<28} {row['total_recalls']:>8} {row['recalls_per_year']:>10.1f} {row['temp_related_pct']:>7.1f}% {row['risk_score']:>7.1f}")

    # Temperature-related insights
    temp_df = df[df["is_temp_related"]]
    if not temp_df.empty:
        print(f"\n  TEMPERATURE-RELATED RECALL INSIGHTS")
        top_temp_firms = temp_df["firm_raw"].value_counts().head(5)
        print(f"  Top firms with temp-related recalls:")
        for firm, cnt in top_temp_firms.items():
            print(f"    • {firm}: {cnt} recalls")

        # Most common temperature-related reasons (extract short phrases)
        temp_reasons = temp_df["reason"].str[:100].value_counts().head(3)
        print(f"\n  Most common temperature-related recall reasons:")
        for reason, cnt in temp_reasons.items():
            print(f"    • [{cnt}x] {reason}...")

    # Biologics vs small molecule comparison
    bio = df[df["is_biologic"]]
    sm = df[~df["is_biologic"]]
    bio_temp_rate = bio["is_temp_related"].mean() * 100 if len(bio) > 0 else 0
    sm_temp_rate = sm["is_temp_related"].mean() * 100 if len(sm) > 0 else 0

    print(f"\n  BIOLOGICS vs SMALL MOLECULE")
    print(f"  {'Biologic recalls:':.<40} {len(bio):,}")
    print(f"  {'Small molecule recalls:':.<40} {len(sm):,}")
    print(f"  {'Biologic temp-related rate:':.<40} {bio_temp_rate:.1f}%")
    print(f"  {'Small molecule temp-related rate:':.<40} {sm_temp_rate:.1f}%")
    if bio_temp_rate > sm_temp_rate and sm_temp_rate > 0:
        print(f"  → Biologics are {bio_temp_rate/sm_temp_rate:.1f}× more likely to have temp-related recalls")

    print(f"\n  KEY FINDINGS")
    print(f"  1. Temperature/storage issues account for {temp_total/total*100:.1f}% of all drug recalls")
    if not metrics_df.empty:
        highest_risk = metrics_df.iloc[0]
        print(f"  2. Highest composite risk: {highest_risk['manufacturer']} (score: {highest_risk['risk_score']:.1f}/10)")
        highest_temp = metrics_df.sort_values("temp_related_pct", ascending=False).iloc[0]
        print(f"  3. Highest temp-recall rate: {highest_temp['manufacturer']} ({highest_temp['temp_related_pct']:.1f}%)")
    print(f"  4. Biologic products show {'higher' if bio_temp_rate > sm_temp_rate else 'comparable'} cold-chain sensitivity")
    print(f"  5. Cold chain monitoring could potentially prevent {int(temp_total * 0.73)} recalls")
    print(f"     (at 73% proactive intervention rate target)")

    print(f"\n{divider}")
    print(f"  Charts saved: chart1–chart5 PNGs in current directory")
    print(divider)


# ═══════════════════════════════════════════════════════════════════════════════
# MAIN
# ═══════════════════════════════════════════════════════════════════════════════

if __name__ == "__main__":
    print("=" * 72)
    print("  BioChain Monitor — Cold Chain Risk Analysis")
    print("  Real FDA enforcement data • openFDA API")
    print("=" * 72)
    print()

    # 1. Fetch data
    raw = fetch_fda_recalls(start_date="2020-01-01", end_date="2025-12-31")

    # 2. Process and tag
    df = process_records(raw)

    # 3. Compute per-manufacturer metrics
    print("Computing manufacturer metrics...")
    metrics = compute_manufacturer_metrics(df)
    print(f"  {len(metrics)} target manufacturers found in data\n")

    # 4. Compute risk scores
    print("Computing composite risk scores...")
    metrics = compute_risk_scores(metrics)
    if not metrics.empty:
        print(f"  Risk range: {metrics['risk_score'].min():.1f} – {metrics['risk_score'].max():.1f}\n")

    # 5. Generate charts
    print("Generating charts...")
    chart_1_recall_frequency(df, metrics)
    chart_2_temp_recalls_by_quarter(df)
    chart_3_severity_by_manufacturer(metrics)
    chart_4_risk_score_ranking(metrics)
    chart_5_biologics_vs_small_molecule(df)
    print()

    # 6. Print summary
    print_summary(df, metrics)
