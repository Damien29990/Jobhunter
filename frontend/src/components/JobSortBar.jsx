import { useTranslation } from 'react-i18next'

function SortButton({ active, title, onClick, children }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      title={title}
      onClick={onClick}
      className={`font-mono text-[12px] px-2 py-1 border ${
        active
          ? 'text-cyan-retro border-cyan-retro'
          : 'text-slate-400 border-slate-700 hover:text-slate-200'
      }`}
    >
      {children}
    </button>
  )
}

export default function JobSortBar({ sort, onChange }) {
  const { t } = useTranslation()
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2" role="group" aria-label={t('kanban.sort.label')}>
      <div className="flex items-center gap-1.5">
        <span className="font-mono text-[12px] text-slate-500">{t('kanban.sort.found')}</span>
        <SortButton
          active={sort.key === 'found' && sort.dir === 'desc'}
          title={t('kanban.sort.foundHint')}
          onClick={() => onChange({ key: 'found', dir: 'desc' })}
        >
          {t('kanban.sort.foundDesc')}
        </SortButton>
        <SortButton
          active={sort.key === 'found' && sort.dir === 'asc'}
          title={t('kanban.sort.foundHint')}
          onClick={() => onChange({ key: 'found', dir: 'asc' })}
        >
          {t('kanban.sort.foundAsc')}
        </SortButton>
      </div>
      <div className="hidden sm:block w-px h-4 bg-slate-700" aria-hidden />
      <div className="flex items-center gap-1.5">
        <span className="font-mono text-[12px] text-slate-500">{t('kanban.sort.score')}</span>
        <SortButton
          active={sort.key === 'score' && sort.dir === 'desc'}
          title={t('kanban.sort.scoreHint')}
          onClick={() => onChange({ key: 'score', dir: 'desc' })}
        >
          {t('kanban.sort.scoreDesc')}
        </SortButton>
        <SortButton
          active={sort.key === 'score' && sort.dir === 'asc'}
          title={t('kanban.sort.scoreHint')}
          onClick={() => onChange({ key: 'score', dir: 'asc' })}
        >
          {t('kanban.sort.scoreAsc')}
        </SortButton>
      </div>
    </div>
  )
}
