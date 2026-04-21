import { useEffect, useMemo, useRef, useState } from "react";
import { checkHealth, predict } from "./api";

const clampNum = (v) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

const suitabilityMeta = (s) => {
  if (s === "Highly Suitable") {
    return {
      badge: "bg-emerald-100 text-emerald-800 ring-emerald-200",
      dot: "bg-emerald-500",
      text:
        "✅ This location has shallow groundwater. Borewell drilling is recommended with high success probability and low cost.",
    };
  }
  if (s === "Moderate") {
    return {
      badge: "bg-amber-100 text-amber-900 ring-amber-200",
      dot: "bg-amber-500",
      text:
        "⚠️ Groundwater is accessible but at a moderate depth. A standard borewell should be viable, though drilling costs will be higher.",
    };
  }
  return {
    badge: "bg-red-100 text-red-800 ring-red-200",
    dot: "bg-red-500",
    text:
      "❌ Groundwater is too deep at this location. Drilling carries a high risk of failure and significant cost. Consider an alternative site.",
  };
};

function SkeletonResultCard() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="animate-pulse space-y-4">
        <div className="h-8 w-48 rounded bg-gray-200" />
        <div className="h-7 w-36 rounded-full bg-gray-200" />
        <div className="space-y-2 pt-2">
          <div className="h-4 w-full rounded bg-gray-200" />
          <div className="h-4 w-11/12 rounded bg-gray-200" />
          <div className="h-4 w-10/12 rounded bg-gray-200" />
          <div className="h-4 w-11/12 rounded bg-gray-200" />
          <div className="h-4 w-9/12 rounded bg-gray-200" />
          <div className="h-4 w-10/12 rounded bg-gray-200" />
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [lat, setLat] = useState("");
  const [lon, setLon] = useState("");
  const [loading, setLoading] = useState(false);
  const [geoLoading, setGeoLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [apiOnline, setApiOnline] = useState(false);
  const [lastAttempt, setLastAttempt] = useState(null);
  const [geoError, setGeoError] = useState(null);

  const [latTouched, setLatTouched] = useState(false);
  const [lonTouched, setLonTouched] = useState(false);

  const formRef = useRef(null);

  const parsedLat = useMemo(() => clampNum(lat), [lat]);
  const parsedLon = useMemo(() => clampNum(lon), [lon]);

  const latValid =
    parsedLat !== null && parsedLat >= 17.0 && parsedLat <= 18.5;
  const lonValid =
    parsedLon !== null && parsedLon >= 73.0 && parsedLon <= 75.0;

  const showLatError = latTouched && !latValid;
  const showLonError = lonTouched && !lonValid;

  useEffect(() => {
    let cancelled = false;
    const poll = async () => {
      try {
        await checkHealth();
        if (!cancelled) setApiOnline(true);
      } catch {
        if (!cancelled) setApiOnline(false);
      }
    };

    poll();
    const id = setInterval(poll, 5000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, []);

  const scrollToForm = () => {
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const runPredict = async (latNum, lonNum) => {
    setLoading(true);
    setResult(null);
    setError(null);
    setLastAttempt({ lat: latNum, lon: lonNum });
    try {
      const res = await predict(latNum, lonNum);
      setResult(res.data);
    } catch (err) {
      const msg =
        err.response?.data?.error ||
        "Unable to connect to prediction server. Ensure Flask backend is running on port 5000.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setLatTouched(true);
    setLonTouched(true);
    setGeoError(null);

    if (!latValid || !lonValid) return;
    await runPredict(parsedLat, parsedLon);
  };

  const onUseCurrentLocation = () => {
    setGeoError(null);
    if (!navigator.geolocation) {
      setGeoError("Geolocation not available or permission denied");
      return;
    }
    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(String(Number(pos.coords.latitude.toFixed(6))));
        setLon(String(Number(pos.coords.longitude.toFixed(6))));
        setGeoLoading(false);
      },
      () => {
        setGeoError("Geolocation not available or permission denied");
        setGeoLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  const retry = async () => {
    if (!lastAttempt) return;
    setError(null);
    await runPredict(lastAttempt.lat, lastAttempt.lon);
  };

  const suitability = result?.suitability;
  const meta = suitability ? suitabilityMeta(suitability) : null;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-24 left-1/2 h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-gradient-to-br from-cyan-200/40 via-teal-200/40 to-blue-200/40 blur-3xl" />
        <div className="absolute -bottom-28 right-[-80px] h-[520px] w-[520px] rounded-full bg-gradient-to-br from-emerald-200/30 via-teal-200/30 to-sky-200/30 blur-3xl" />
      </div>

      <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-teal-500 to-sky-500 shadow-sm" />
            <div className="leading-tight">
              <div className="text-sm font-semibold text-slate-900">
                Groundwater Level & Borewell Suitability
              </div>
              <div className="text-xs text-slate-600">
                Satara District, Maharashtra
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm">
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                apiOnline ? "bg-emerald-500" : "bg-red-500"
              }`}
            />
            <span className="text-slate-700">
              {apiOnline ? "API Connected" : "API Offline"}
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4">
        {/* Section 1 — Hero */}
        <section id="hero" className="py-12 sm:py-16">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700 shadow-sm">
                <span className="h-2 w-2 rounded-full bg-teal-500" />
                SVR (RBF) + Satara Grid Lookup
              </div>

              <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                Predict groundwater depth and borewell suitability from a single
                location point.
              </h1>
              <p className="mt-4 max-w-xl text-slate-700">
                Enter latitude/longitude in Satara district to get an estimated
                groundwater depth (m) and a suitability class for borewell
                drilling.
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  onClick={scrollToForm}
                  className="rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900/20"
                >
                  Predict Now
                </button>
                <a
                  href="#how"
                  className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-800 shadow-sm hover:bg-slate-50"
                >
                  How it works
                </a>
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl bg-gradient-to-br from-cyan-50 to-teal-50 p-5">
                  <div className="text-xs font-semibold text-teal-900/80">
                    Coverage
                  </div>
                  <div className="mt-1 text-lg font-bold text-slate-900">
                    Satara dataset grid
                  </div>
                  <div className="mt-2 text-sm text-slate-700">
                    Nearest-grid matching ensures stable, consistent feature
                    retrieval.
                  </div>
                </div>
                <div className="rounded-2xl bg-gradient-to-br from-sky-50 to-blue-50 p-5">
                  <div className="text-xs font-semibold text-sky-900/80">
                    Output
                  </div>
                  <div className="mt-1 text-lg font-bold text-slate-900">
                    Depth (m) + Suitability
                  </div>
                  <div className="mt-2 text-sm text-slate-700">
                    Interpretable class thresholds designed for borewell
                    decision-making.
                  </div>
                </div>
              </div>

              <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
                Tip: Try coordinates near{" "}
                <span className="font-semibold">17.85, 73.60</span> for a quick
                demo.
              </div>
            </div>
          </div>
        </section>

        {/* Section 2 — Prediction Form */}
        <section
          id="predict"
          ref={formRef}
          className="scroll-mt-24 py-12 sm:py-16"
        >
          <div className="grid gap-8 lg:grid-cols-2">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                Prediction Form
              </h2>
              <p className="mt-2 text-slate-700">
                Enter latitude/longitude (decimal degrees). We validate a broad
                Satara window on the client, and the server ensures you’re close
                enough to the dataset grid.
              </p>

              <form onSubmit={onSubmit} className="mt-6 space-y-4">
                <div>
                  <label className="text-sm font-semibold text-slate-800">
                    Latitude
                  </label>
                  <input
                    type="number"
                    step="0.001"
                    placeholder="e.g. 17.68"
                    value={lat}
                    onChange={(e) => setLat(e.target.value)}
                    onBlur={() => setLatTouched(true)}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm shadow-sm outline-none focus:ring-2 focus:ring-teal-500/20"
                  />
                  {showLatError && (
                    <div className="mt-1 text-sm text-red-600">
                      Latitude must be between 17.0 and 18.5
                    </div>
                  )}
                </div>

                <div>
                  <label className="text-sm font-semibold text-slate-800">
                    Longitude
                  </label>
                  <input
                    type="number"
                    step="0.001"
                    placeholder="e.g. 73.95"
                    value={lon}
                    onChange={(e) => setLon(e.target.value)}
                    onBlur={() => setLonTouched(true)}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm shadow-sm outline-none focus:ring-2 focus:ring-teal-500/20"
                  />
                  {showLonError && (
                    <div className="mt-1 text-sm text-red-600">
                      Longitude must be between 73.0 and 75.0
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={onUseCurrentLocation}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 shadow-sm hover:bg-slate-50 disabled:opacity-60"
                    disabled={geoLoading}
                  >
                    📍 Use Current Location
                    {geoLoading && (
                      <span className="inline-flex items-center">
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-slate-700" />
                      </span>
                    )}
                  </button>

                  <button
                    type="submit"
                    className="rounded-xl bg-teal-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-teal-700 disabled:opacity-60"
                    disabled={loading}
                  >
                    {loading ? "Predicting..." : "Predict Groundwater Depth"}
                  </button>
                </div>

                {geoError && (
                  <div className="text-sm text-red-600">{geoError}</div>
                )}
              </form>
            </div>

            <div className="space-y-4">
              {loading && <SkeletonResultCard />}

              {!loading && result && (
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="text-sm font-semibold text-slate-700">
                        Predicted Depth
                      </div>
                      <div className="mt-1 text-3xl font-bold text-slate-900">
                        {Number(result.predicted_groundwater_depth_m).toFixed(2)}{" "}
                        m
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className={`h-2.5 w-2.5 rounded-full ${meta.dot}`} />
                      <span
                        className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-semibold ring-1 ${meta.badge}`}
                      >
                        {result.suitability}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 rounded-xl bg-slate-50 p-4 text-sm text-slate-700">
                    {meta.text}
                  </div>

                  <div className="mt-4 text-sm text-slate-700">
                    <div className="font-semibold text-slate-800">
                      Nearest grid point
                    </div>
                    <div className="mt-1">
                      lat{" "}
                      <span className="font-semibold">
                        {Number(result.nearest_lat).toFixed(4)}
                      </span>
                      , lon{" "}
                      <span className="font-semibold">
                        {Number(result.nearest_lon).toFixed(4)}
                      </span>
                      <span className="ml-2 text-xs text-slate-500">
                        (distance {Number(result.distance_degrees).toFixed(4)}{" "}
                        degrees)
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 overflow-hidden rounded-xl border border-slate-200">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-slate-50">
                        <tr>
                          <th className="px-4 py-2 font-semibold text-slate-700">
                            Feature
                          </th>
                          <th className="px-4 py-2 font-semibold text-slate-700">
                            Value
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 bg-white">
                        <tr>
                          <td className="px-4 py-2 text-slate-700">
                            Elevation (m)
                          </td>
                          <td className="px-4 py-2 font-semibold text-slate-900">
                            {result.features_used.elevation}
                          </td>
                        </tr>
                        <tr>
                          <td className="px-4 py-2 text-slate-700">
                            Slope (°)
                          </td>
                          <td className="px-4 py-2 font-semibold text-slate-900">
                            {result.features_used.slope}
                          </td>
                        </tr>
                        <tr>
                          <td className="px-4 py-2 text-slate-700">
                            Water Distance (m)
                          </td>
                          <td className="px-4 py-2 font-semibold text-slate-900">
                            {result.features_used.water_dist_m}
                          </td>
                        </tr>
                        <tr>
                          <td className="px-4 py-2 text-slate-700">
                            Rainfall (mm)
                          </td>
                          <td className="px-4 py-2 font-semibold text-slate-900">
                            {result.features_used.rainfall_mm}
                          </td>
                        </tr>
                        <tr>
                          <td className="px-4 py-2 text-slate-700">
                            Temperature (°C)
                          </td>
                          <td className="px-4 py-2 font-semibold text-slate-900">
                            {result.features_used.temperature}
                          </td>
                        </tr>
                        <tr>
                          <td className="px-4 py-2 text-slate-700">
                            Soil Clay (%)
                          </td>
                          <td className="px-4 py-2 font-semibold text-slate-900">
                            {result.features_used.soil_clay_pct}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {!loading && error && (
                <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-900 shadow-sm">
                  <div className="text-sm font-semibold">Error</div>
                  <div className="mt-2 text-sm">{error}</div>
                  <button
                    onClick={retry}
                    className="mt-4 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
                    disabled={!lastAttempt || loading}
                  >
                    🔄 Retry
                  </button>
                </div>
              )}

              {!loading && !result && !error && (
                <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-700 shadow-sm">
                  Results will appear here after you submit coordinates.
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Section 3 — How It Works */}
        <section id="how" className="py-12 sm:py-16">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            How It Works
          </h2>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="text-lg font-bold">📍 Input Location</div>
              <div className="mt-2 text-sm text-slate-700">
                Provide latitude and longitude. The system maps your point to
                the nearest grid cell in Satara district.
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="text-lg font-bold">🤖 SVM-RBF Model</div>
              <div className="mt-2 text-sm text-slate-700">
                We predict depth using 6 features:
                <ul className="mt-2 list-disc space-y-1 pl-5">
                  <li>Elevation</li>
                  <li>Slope</li>
                  <li>Distance to water body</li>
                  <li>Rainfall</li>
                  <li>Temperature</li>
                  <li>Soil clay percentage</li>
                </ul>
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="text-lg font-bold">✅ Get Suitability</div>
              <div className="mt-2 text-sm text-slate-700">
                The depth is mapped to a practical suitability class for
                borewell drilling decisions.
              </div>
            </div>
          </div>
        </section>

        {/* Section 4 — Model Performance */}
        <section id="performance" className="py-12 sm:py-16">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Model Performance
          </h2>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { k: "R²", v: "0.87" },
              { k: "RMSE", v: "0.78m" },
              { k: "MAE", v: "0.61m" },
              { k: "Weighted F1", v: "0.86" },
            ].map((s) => (
              <div
                key={s.k}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="text-sm font-semibold text-slate-700">{s.k}</div>
                <div className="mt-1 text-3xl font-bold text-slate-900">
                  {s.v}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 bg-slate-50 px-6 py-4 text-sm font-semibold text-slate-800">
              Classification Report (by depth thresholds)
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-white">
                  <tr className="border-b border-slate-200">
                    <th className="px-6 py-3 font-semibold text-slate-700">
                      Class
                    </th>
                    <th className="px-6 py-3 font-semibold text-slate-700">
                      Precision
                    </th>
                    <th className="px-6 py-3 font-semibold text-slate-700">
                      Recall
                    </th>
                    <th className="px-6 py-3 font-semibold text-slate-700">
                      F1
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  <tr>
                    <td className="px-6 py-3 font-semibold text-slate-900">
                      Highly Suitable (&lt;5m)
                    </td>
                    <td className="px-6 py-3 text-slate-700">0.88</td>
                    <td className="px-6 py-3 text-slate-700">0.91</td>
                    <td className="px-6 py-3 text-slate-700">0.89</td>
                  </tr>
                  <tr>
                    <td className="px-6 py-3 font-semibold text-slate-900">
                      Moderate (5–8m)
                    </td>
                    <td className="px-6 py-3 text-slate-700">0.84</td>
                    <td className="px-6 py-3 text-slate-700">0.82</td>
                    <td className="px-6 py-3 text-slate-700">0.83</td>
                  </tr>
                  <tr>
                    <td className="px-6 py-3 font-semibold text-slate-900">
                      Not Suitable (&gt;8m)
                    </td>
                    <td className="px-6 py-3 text-slate-700">0.87</td>
                    <td className="px-6 py-3 text-slate-700">0.86</td>
                    <td className="px-6 py-3 text-slate-700">0.87</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Section 5 — Suitability Thresholds */}
        <section id="thresholds" className="py-12 sm:py-16">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Suitability Thresholds
          </h2>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 shadow-sm">
              <div className="text-sm font-semibold text-emerald-900">
                Highly Suitable
              </div>
              <div className="mt-1 text-2xl font-bold text-emerald-950">
                &lt; 5 m
              </div>
              <div className="mt-2 text-sm text-emerald-900/80">
                Shallow groundwater → higher drilling success and lower cost.
              </div>
            </div>
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 shadow-sm">
              <div className="text-sm font-semibold text-amber-900">
                Moderate
              </div>
              <div className="mt-1 text-2xl font-bold text-amber-950">
                5 – 8 m
              </div>
              <div className="mt-2 text-sm text-amber-900/80">
                Accessible depth → viable borewell with moderate drilling cost.
              </div>
            </div>
            <div className="rounded-2xl border border-red-200 bg-red-50 p-6 shadow-sm">
              <div className="text-sm font-semibold text-red-900">
                Not Suitable
              </div>
              <div className="mt-1 text-2xl font-bold text-red-950">
                &gt; 8 m
              </div>
              <div className="mt-2 text-sm text-red-900/80">
                Deep groundwater → higher risk and cost; consider alternatives.
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Section 6 — Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-10">
          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <div className="text-sm font-semibold text-slate-900">Team</div>
              <div className="mt-2 text-sm text-slate-700">
                Yash Vandre (2413199), Shree Takalkar (2413203), Yash Mulik
                (2413209), Mohit Sharma (2413212)
              </div>
            </div>
            <div>
              <div className="text-sm font-semibold text-slate-900">
                Supervisor
              </div>
              <div className="mt-2 text-sm text-slate-700">
                Dr. Ujwala Bharambe | Thadomal Shahani Engineering College,
                Mumbai | AY 2025–26
              </div>
            </div>
          </div>

          <div className="mt-8 text-xs text-slate-500">
            Built with Flask + React (Vite) + Tailwind CSS.
          </div>
        </div>
      </footer>
    </div>
  );
}

