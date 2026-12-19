/**
 * Estado de error con opción de reintentar, adaptado a ambos temas.
 */
export default function LoadError({ message, onRetry }) {
  return (
    <div role="alert" className="flex flex-col items-center gap-4 py-10 text-center">
      <p className="text-sm tracking-wide text-stone-700 dark:text-indigo-200/75">
        <span aria-hidden="true" className="mr-1.5 text-amber-700 dark:text-amber-200/80">◊</span>
        {message}
      </p>
      <p className="text-xs text-stone-500 dark:text-indigo-300/55 max-w-sm">
        El servidor puede tardar unos segundos en despertar. Probá de nuevo en un momento.
      </p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="px-4 py-2 rounded-lg text-xs font-medium tracking-[0.15em] uppercase cursor-pointer border border-amber-800/30 text-stone-800 hover:bg-amber-900/10 dark:border-indigo-400/30 dark:text-indigo-100 dark:hover:bg-indigo-500/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
        >
          Reintentar ↻
        </button>
      )}
    </div>
  );
}
