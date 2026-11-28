export default function MethodologyPage() {
  return (
    <div className="flex-1 overflow-y-auto p-6 lg:p-10 bg-canvas space-y-10 max-w-4xl mx-auto">
      <div>
        <span className="text-xs font-mono uppercase tracking-widest text-accent">
          Scientific Documentation
        </span>
        <h1 className="text-3xl md:text-4xl font-extrabold text-text-primary mt-1">
          Methodology & Statistical Framework
        </h1>
      </div>

      <p className="text-sm text-text-secondary leading-relaxed">
        CityWatch is designed around a single core scientific premise:{" "}
        <strong className="text-text-primary">
          high volume does not equal an anomaly
        </strong>
        . This publication details the statistical models, baseline estimators,
        spatial autocorrelation tests, and transparent severity scoring used
        throughout the observatory.
      </p>

      {/* Section 1 */}
      <div className="space-y-4 pt-4 border-t border-border">
        <h2 className="text-xl font-bold text-text-primary flex items-center space-x-2">
          <span>1. Causal Historical Baselines</span>
        </h2>
        <p className="text-xs text-text-secondary leading-relaxed">
          Operational anomaly detection requires strictly causal baseline
          estimation: future observations must never leak into historical
          models. For each geographic unit $i$ and category $c$ at date $t$, the
          expected baseline is fitted strictly using observations prior to $t$:
        </p>

        <div className="p-4 rounded-lg bg-surface border border-border font-mono text-xs text-accent">
          Expected(t) = Median&#123; y(t - 1), y(t - 2), ..., y(t - K) &#125;
        </div>

        <p className="text-xs text-text-secondary leading-relaxed">
          Where $K$ is the trailing historical window (typically 28 days). Scale
          is estimated using the Median Absolute Deviation (MAD):
        </p>

        <div className="p-4 rounded-lg bg-surface border border-border font-mono text-xs text-accent">
          Scale = 1.4826 &times; Median&#123; |y - Median(y)| &#125;
        </div>

        <p className="text-xs text-text-secondary leading-relaxed">
          The factor 1.4826 ensures consistent scale estimation for normally
          distributed residuals while providing total robustness against
          historical outliers.
        </p>
      </div>

      {/* Section 2 */}
      <div className="space-y-4 pt-4 border-t border-border">
        <h2 className="text-xl font-bold text-text-primary flex items-center space-x-2">
          <span>2. Robust Z-Scores & Exceedance</span>
        </h2>
        <p className="text-xs text-text-secondary leading-relaxed">
          Deviations are evaluated as standardized robust z-scores:
        </p>

        <div className="p-4 rounded-lg bg-surface border border-border font-mono text-xs text-deviation-positive font-bold">
          Robust_Z = (Observed - Expected) / (1.4826 &times; MAD)
        </div>

        <p className="text-xs text-text-secondary leading-relaxed">
          To prevent spurious alarms in sparse series (e.g. 1 complaint jumping
          to 3), CityWatch requires dual criteria:
        </p>
        <ul className="list-disc list-inside text-xs text-text-secondary space-y-1.5 pl-2">
          <li>
            <strong>Statistical Significance:</strong> Robust Z &ge; 2.5 or
            Observed &gt; 95% Upper Predictive Bound
          </li>
          <li>
            <strong>Practical Significance:</strong> Absolute excess &ge; 3.0
            complaints AND relative deviation &ge; 35%
          </li>
        </ul>
      </div>

      {/* Section 3 */}
      <div className="space-y-4 pt-4 border-t border-border">
        <h2 className="text-xl font-bold text-text-primary flex items-center space-x-2">
          <span>3. Citywide-Adjusted Local Detection</span>
        </h2>
        <p className="text-xs text-text-secondary leading-relaxed">
          When citywide environmental or civic events cause surges across New
          York (e.g. a sub-zero cold snap driving heating calls everywhere), a
          local increase may simply reflect citywide ambient dynamics.
        </p>
        <p className="text-xs text-text-secondary leading-relaxed">
          CityWatch computes a focal-excluded citywide adjustment factor:
        </p>

        <div className="p-4 rounded-lg bg-surface border border-border font-mono text-xs text-accent">
          Adjustment_Factor = (City_Observed - Focal_Observed) / (City_Expected
          - Focal_Expected)
          <br />
          Local_Expected = Historical_Expected &times; Adjustment_Factor
        </div>

        <p className="text-xs text-text-secondary leading-relaxed">
          Excluding the focal cell guarantees zero self-influence, isolating
          genuinely localized infrastructure events from citywide surges.
        </p>
      </div>

      {/* Section 4 */}
      <div className="space-y-4 pt-4 border-t border-border">
        <h2 className="text-xl font-bold text-text-primary flex items-center space-x-2">
          <span>4. Multi-Criteria Severity Index (0–100)</span>
        </h2>
        <p className="text-xs text-text-secondary leading-relaxed">
          The severity index combines six documented, bounded components into a
          transparent score:
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs font-mono">
          <div className="p-3 rounded bg-surface border border-border">
            <span className="text-accent font-bold">30%</span> Statistical
            Deviation
          </div>
          <div className="p-3 rounded bg-surface border border-border">
            <span className="text-accent font-bold">20%</span> Relative Increase
          </div>
          <div className="p-3 rounded bg-surface border border-border">
            <span className="text-accent font-bold">20%</span> Absolute Excess
          </div>
          <div className="p-3 rounded bg-surface border border-border">
            <span className="text-accent font-bold">15%</span> Signal
            Persistence
          </div>
          <div className="p-3 rounded bg-surface border border-border">
            <span className="text-accent font-bold">10%</span> Spatial Coherence
          </div>
          <div className="p-3 rounded bg-surface border border-border">
            <span className="text-accent font-bold">5%</span> Acceleration
          </div>
        </div>

        <p className="text-xs text-text-secondary leading-relaxed">
          <strong>Important Disclose:</strong> A severity score of 85 does not
          represent an 85% probability of a municipal crisis. It represents a
          normalized composite ranking of empirical deviation magnitude.
        </p>
      </div>

      {/* Section 5 */}
      <div className="space-y-4 pt-4 border-t border-border">
        <h2 className="text-xl font-bold text-text-primary flex items-center space-x-2">
          <span>5. Limitations & Responsible Interpretation</span>
        </h2>
        <div className="p-4 rounded-lg bg-surface border border-border/80 text-xs text-text-secondary space-y-2">
          <p>
            CityWatch analyzes{" "}
            <strong>reported municipal service requests</strong>, not direct
            sensor measurements or physical realities. Reporting volumes
            reflect:
          </p>
          <ul className="list-disc list-inside space-y-1 pl-2">
            <li>
              Differences in residents&apos; awareness and propensity to file
              311 complaints.
            </li>
            <li>
              Repeated reporting of single visible street events by multiple
              passersby.
            </li>
            <li>
              Agency changes in complaint category display names or dispatch
              workflows.
            </li>
          </ul>
          <p className="pt-2 text-text-muted">
            CityWatch is an exploratory research and observational instrument.
            It does not provide emergency response or automated enforcement
            recommendations.
          </p>
        </div>
      </div>
    </div>
  );
}
