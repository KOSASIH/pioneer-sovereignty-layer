import { AlertTriangle, Check, Copy, Home, RefreshCw, RotateCcw } from 'lucide-react';
import React from 'react';
import { tr } from '../i18n/translations';
import { Language } from '../types';

interface ModuleErrorBoundaryProps {
  moduleName: string;
  language: Language;
  onReloadModule: () => void;
  onGoHome: () => void;
  onResetDemoData: () => void;
  children: React.ReactNode;
}

interface ModuleErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
  errorStack: string;
  copied: boolean;
}

export class ModuleErrorBoundary extends React.Component<
  ModuleErrorBoundaryProps,
  ModuleErrorBoundaryState
> {
  constructor(props: ModuleErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      errorMessage: '',
      errorStack: '',
      copied: false,
    };
  }

  static getDerivedStateFromError(error: Error): Partial<ModuleErrorBoundaryState> {
    return {
      hasError: true,
      errorMessage: error?.message || 'Unexpected rendering error',
      errorStack: error?.stack || String(error),
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error(`[PSL ErrorBoundary] Module "${this.props.moduleName}" crashed:`, error, info);
    this.setState({
      errorStack: `${error?.stack || String(error)}\n${info?.componentStack || ''}`.trim(),
    });
  }

  private handleCopy = async () => {
    const details = [
      `App: PSL V7.1`,
      `Module: ${this.props.moduleName}`,
      `Time: ${new Date().toISOString()}`,
      `Error: ${this.state.errorMessage}`,
      `Details:\n${this.state.errorStack}`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(details);
      this.setState({ copied: true });
      window.setTimeout(() => this.setState({ copied: false }), 1800);
    } catch {
      // Clipboard may be blocked inside restricted iframe
    }
  };

  private handleReload = () => {
    this.setState({ hasError: false, errorMessage: '', errorStack: '', copied: false });
    this.props.onReloadModule();
  };

  private handleGoHome = () => {
    this.setState({ hasError: false, errorMessage: '', errorStack: '', copied: false });
    this.props.onGoHome();
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const { language, moduleName, onResetDemoData } = this.props;
    return (
      <div
        role="alert"
        className="mx-auto max-w-2xl rounded-2xl border border-rose-500/40 bg-[#080D1B]/95 p-6 shadow-xl sm:p-8"
      >
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-rose-500/40 bg-rose-500/15 text-rose-300">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-mono-tabular text-[11px] uppercase tracking-[0.18em] text-rose-300">
              PSL V7 · {tr(language, 'Pemulihan Modul', 'Module Recovery')}
            </p>
            <h2 className="mt-1 font-display text-xl font-semibold text-white sm:text-2xl">
              {tr(
                language,
                `Modul "${moduleName}" mengalami gangguan`,
                `Module "${moduleName}" ran into an error`
              )}
            </h2>
            <p className="mt-2 text-sm text-slate-300">
              {tr(
                language,
                'Jangan khawatir — sidebar, dompet, dan data lokal Anda tetap aman. Anda dapat memuat ulang modul ini atau kembali ke Pusat Komando.',
                'Do not worry — the sidebar, header, and your local data remain safe. You can reload this module or return to Command Center.'
              )}
            </p>
            <div className="mt-4 rounded-xl border border-slate-800 bg-[#040710] p-3 font-mono-tabular text-xs text-rose-200 break-words">
              {this.state.errorMessage}
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={this.handleReload}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-violet-600 px-4 text-xs font-semibold text-white transition hover:bg-violet-500"
          >
            <RefreshCw className="h-4 w-4" />
            {tr(language, 'Muat Ulang Modul', 'Reload Module')}
          </button>
          <button
            type="button"
            onClick={this.handleGoHome}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-4 text-xs font-semibold text-cyan-100 transition hover:bg-cyan-500/25"
          >
            <Home className="h-4 w-4" />
            {tr(language, 'Kembali ke Pusat Komando', 'Back to Command Center')}
          </button>
          <button
            type="button"
            onClick={() => void this.handleCopy()}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-slate-700 bg-slate-900/70 px-4 text-xs font-semibold text-slate-200 transition hover:border-slate-500 hover:text-white"
          >
            {this.state.copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
            {this.state.copied
              ? tr(language, 'Detail Disalin', 'Details Copied')
              : tr(language, 'Salin Detail Error', 'Copy Error Details')}
          </button>
          <button
            type="button"
            onClick={() => {
              this.setState({ hasError: false, errorMessage: '', errorStack: '', copied: false });
              onResetDemoData();
            }}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 text-xs font-semibold text-rose-200 transition hover:bg-rose-500/20"
          >
            <RotateCcw className="h-4 w-4" />
            {tr(language, 'Reset Data Demo', 'Reset Demo Data')}
          </button>
        </div>
      </div>
    );
  }
}
