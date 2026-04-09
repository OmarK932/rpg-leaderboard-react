import { useMemo, useState } from 'react';
import { useHeroes } from '../hooks/useHeroes';
import { LoadingState, ErrorState, EmptyState } from '../components/StateComponents';
import { useQuests } from '../hooks/useQuests';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

type SortBy = 'level' | 'hp' | 'class';

const HERO_EMOJIS = ['⚔️', '🧙', '🛡️', '🏹', '🔥', '🌙', '💀', '✨'];

function LeaderboardPage() {
  const { heroes, loading, error, refetch } = useHeroes();
  const { quests } = useQuests();

  const [sortBy, setSortBy] = useState<SortBy>('level');
  const [filterClass, setFilterClass] = useState('Tous');
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const heroesPerPage = 10;

  const classes = useMemo(() => {
    const uniqueClasses = [...new Set(heroes.map(hero => hero.classe))];
    return ['Tous', ...uniqueClasses];
  }, [heroes]);

  const questsCompletedByHero = useMemo(() => {
    const map = new Map<number, number>();

    heroes.forEach(hero => {
      const pseudoCount = quests.filter(
        quest => quest.id % heroes.length === hero.id % heroes.length
      ).length;
      map.set(hero.id, pseudoCount);
    });

    return map;
  }, [heroes, quests]);

  const filteredAndSortedHeroes = useMemo(() => {
    const result = heroes
      .filter(hero => {
        if (filterClass === 'Tous') return true;
        return hero.classe === filterClass;
      })
      .filter(hero =>
        hero.name.toLowerCase().includes(search.toLowerCase())
      )
      .sort((a, b) => {
        if (sortBy === 'level') {
          if (b.level !== a.level) return b.level - a.level;
          return b.hp - a.hp;
        }

        if (sortBy === 'hp') {
          if (b.hp !== a.hp) return b.hp - a.hp;
          return b.level - a.level;
        }

        if (sortBy === 'class') {
          const classCompare = a.classe.localeCompare(b.classe);
          if (classCompare !== 0) return classCompare;
          return b.level - a.level;
        }

        return 0;
      });

    return result;
  }, [heroes, filterClass, search, sortBy]);

  const totalPages = Math.ceil(filteredAndSortedHeroes.length / heroesPerPage);

  const paginatedHeroes = useMemo(() => {
    const start = (currentPage - 1) * heroesPerPage;
    const end = start + heroesPerPage;
    return filteredAndSortedHeroes.slice(start, end);
  }, [filteredAndSortedHeroes, currentPage]);

  const topChartData = useMemo(() => {
    return filteredAndSortedHeroes.slice(0, 5).map((hero) => ({
      name: hero.name,
      level: hero.level,
      hp: hero.hp,
    }));
  }, [filteredAndSortedHeroes]);

  const resetFilters = () => {
    setSortBy('level');
    setFilterClass('Tous');
    setSearch('');
    setCurrentPage(1);
  };

  const handleSortChange = (value: SortBy) => {
    setSortBy(value);
    setCurrentPage(1);
  };

  const handleClassChange = (value: string) => {
    setFilterClass(value);
    setCurrentPage(1);
  };

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setCurrentPage(1);
  };

  if (loading) return <LoadingState message="Chargement du classement..." />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;

  return (
    <div className="page leaderboard-page">
      <div className="page-header">
        <div>
          <h2 className="page-title">🏆 Leaderboard</h2>
          <p className="page-subtitle">Classement complet des héros</p>
        </div>
      </div>

      <section className="leaderboard-controls">
        <div className="leaderboard-search">
          <input
            type="text"
            placeholder="Rechercher un héros..."
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
          />
        </div>

        <div className="leaderboard-filter">
          <select
            value={filterClass}
            onChange={(e) => handleClassChange(e.target.value)}
          >
            {classes.map(classe => (
              <option key={classe} value={classe}>
                {classe}
              </option>
            ))}
          </select>
        </div>

        <div className="leaderboard-sort">
          <button
            className={sortBy === 'level' ? 'active-sort' : ''}
            onClick={() => handleSortChange('level')}
          >
            Niveau ↓
          </button>
          <button
            className={sortBy === 'hp' ? 'active-sort' : ''}
            onClick={() => handleSortChange('hp')}
          >
            HP ↓
          </button>
          <button
            className={sortBy === 'class' ? 'active-sort' : ''}
            onClick={() => handleSortChange('class')}
          >
            Classe A-Z
          </button>
          <button className="reset-btn" onClick={resetFilters}>
            Reset filters
          </button>
        </div>
      </section>

      {filteredAndSortedHeroes.length === 0 ? (
        <EmptyState
          emoji="🏆"
          title="Aucun héros trouvé"
          subtitle="Essaie de modifier les filtres."
        />
      ) : (
        <>
          <section className="leaderboard-table-wrapper fade-in">
            <table className="leaderboard-table">
              <thead>
                <tr>
                  <th>Rang</th>
                  <th>Nom</th>
                  <th>Classe</th>
                  <th>Niveau</th>
                  <th>PV</th>
                  <th>Statut</th>
                  <th>Quêtes</th>
                </tr>
              </thead>
              <tbody>
                {paginatedHeroes.map((hero, index) => {
                  const globalRank = (currentPage - 1) * heroesPerPage + index + 1;
                  const isFirst = globalRank === 1;

                  return (
                    <tr
                      key={hero.id}
                      className={isFirst ? 'hero-row first-place animated-row' : 'hero-row animated-row'}
                      style={{ animationDelay: `${index * 70}ms` }}
                    >
                      <td>
                     {globalRank === 1 && '🥇 1'}
                     {globalRank === 2 && '🥈 2'}
                     {globalRank === 3 && '🥉 3'}
                     {globalRank > 3 && globalRank}
                    </td>
                      <td>
                        <span className="hero-name-cell">
                          <span>{HERO_EMOJIS[hero.id % HERO_EMOJIS.length]}</span>
                          <span>{hero.name}</span>
                        </span>
                      </td>
                      <td>{hero.classe}</td>
                      <td>{hero.level}</td>
                      <td>{hero.hp}</td>
                      <td>{hero.isAlive ? '🟢 Vivant' : '💀 Mort'}</td>
                      <td>{questsCompletedByHero.get(hero.id) ?? 0}</td>
                      <td>{hero.questsCompleted}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </section>

          <section className="pagination">
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
            >
              ← Précédent
            </button>

            <span>
              Page {currentPage} / {totalPages || 1}
            </span>

            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages || totalPages === 0}
            >
              Suivant →
            </button>
          </section>

          <section className="leaderboard-chart fade-in">
            <h3> Top 5 héros</h3>
            <div className="chart-box">
              <ResponsiveContainer width="100%" height={320}>
                <BarChart data={topChartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="level" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>
        </>
      )}
    </div>
  );
}

export default LeaderboardPage;