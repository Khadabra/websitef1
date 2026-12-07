import { useEffect, useState } from 'react';
import { RACE_CALENDAR } from '../data/hyundaiF1Data';

export interface LiveSessionSlot {
  key: string;
  label: string;
  isoUtc: string;
}

export interface LiveRaceWeekend {
  round: string;
  season: string;
  raceName: string;
  circuitName: string;
  locality: string;
  country: string;
  raceIsoUtc: string;
  sessions: LiveSessionSlot[];
  isFallback?: boolean;
}

export interface LiveStandingItem {
  position: string;
  code: string;
  familyName: string;
  constructorName: string;
  points: string;
}

export interface LiveTrackWeather {
  circuitName: string;
  countryName: string;
  sessionName: string;
  trackTempC: number;
  airTempC: number;
  humidityPct: number;
}

export interface LiveF1State {
  races: LiveRaceWeekend[];
  standings: LiveStandingItem[];
  weather: LiveTrackWeather | null;
  source: 'live' | 'fallback';
  loading: boolean;
}

function toIsoUtc(date?: string, time?: string): string | null {
  if (!date) return null;
  const cleanTime = time ? (time.endsWith('Z') ? time : `${time}Z`) : '14:00:00Z';
  const iso = `${date}T${cleanTime}`;
  return Number.isNaN(Date.parse(iso)) ? null : iso;
}

function buildFallbackRaces(): LiveRaceWeekend[] {
  const baseDate = new Date();
  return RACE_CALENDAR.map((item, idx) => {
    const raceDate = new Date(baseDate.getTime() + (idx + 1) * 7 * 86400_000);
    const iso = raceDate.toISOString();
    return {
      round: item.round,
      season: String(baseDate.getFullYear()),
      raceName: item.grandPrix,
      circuitName: item.circuit,
      locality: item.country,
      country: item.country,
      raceIsoUtc: iso,
      isFallback: true,
      sessions: [
        { key: 'fp1', label: 'Practice 1', isoUtc: new Date(raceDate.getTime() - 2 * 86400_000).toISOString() },
        { key: 'qual', label: 'Qualifying', isoUtc: new Date(raceDate.getTime() - 1 * 86400_000).toISOString() },
        { key: 'race', label: 'Grand Prix', isoUtc: iso },
      ],
    };
  });
}

interface JolpicaSessionObj {
  date?: string;
  time?: string;
}

interface JolpicaRaceRaw {
  season?: string;
  round?: string;
  raceName?: string;
  date?: string;
  time?: string;
  Circuit?: {
    circuitName?: string;
    Location?: { locality?: string; country?: string };
  };
  FirstPractice?: JolpicaSessionObj;
  SecondPractice?: JolpicaSessionObj;
  ThirdPractice?: JolpicaSessionObj;
  SprintQualifying?: JolpicaSessionObj;
  Sprint?: JolpicaSessionObj;
  Qualifying?: JolpicaSessionObj;
}

function mapJolpicaRace(raw: JolpicaRaceRaw): LiveRaceWeekend | null {
  const raceIso = toIsoUtc(raw.date, raw.time);
  if (!raceIso) return null;

  const sessionDefs: Array<[string, string, JolpicaSessionObj | undefined]> = [
    ['fp1', 'Practice 1', raw.FirstPractice],
    ['fp2', 'Practice 2', raw.SecondPractice],
    ['sq', 'Sprint Quali', raw.SprintQualifying],
    ['sprint', 'Sprint', raw.Sprint],
    ['fp3', 'Practice 3', raw.ThirdPractice],
    ['qual', 'Qualifying', raw.Qualifying],
  ];

  const sessions: LiveSessionSlot[] = [];
  for (const [key, label, s] of sessionDefs) {
    const iso = toIsoUtc(s?.date, s?.time);
    if (iso) sessions.push({ key, label, isoUtc: iso });
  }
  sessions.push({ key: 'race', label: 'Grand Prix', isoUtc: raceIso });
  sessions.sort((a, b) => Date.parse(a.isoUtc) - Date.parse(b.isoUtc));

  const roundNum = String(raw.round ?? '01').padStart(2, '0');
  return {
    round: `R${roundNum}`,
    season: raw.season ?? String(new Date().getFullYear()),
    raceName: raw.raceName ?? 'Formula 1 Grand Prix',
    circuitName: raw.Circuit?.circuitName ?? 'International Circuit',
    locality: raw.Circuit?.Location?.locality ?? '',
    country: raw.Circuit?.Location?.country ?? '',
    raceIsoUtc: raceIso,
    sessions,
  };
}

export function useLiveF1Data(): LiveF1State {
  const [state, setState] = useState<LiveF1State>(() => ({
    races: buildFallbackRaces(),
    standings: [],
    weather: null,
    source: 'fallback',
    loading: true,
  }));

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    async function load() {
      const [schedRes, standRes, sessRes, weatherRes] = await Promise.allSettled([
        fetch('https://api.jolpi.ca/ergast/f1/current.json', { signal }).then((r) =>
          r.ok ? r.json() : Promise.reject(new Error('schedule failed'))
        ),
        fetch('https://api.jolpi.ca/ergast/f1/current/driverstandings.json', { signal }).then((r) =>
          r.ok ? r.json() : Promise.reject(new Error('standings failed'))
        ),
        fetch('https://api.openf1.org/v1/sessions?session_key=latest', { signal }).then((r) =>
          r.ok ? r.json() : Promise.reject(new Error('openf1 session failed'))
        ),
        fetch('https://api.openf1.org/v1/weather?session_key=latest', { signal }).then((r) =>
          r.ok ? r.json() : Promise.reject(new Error('openf1 weather failed'))
        ),
      ]);

      if (signal.aborted) return;

      let pickedRaces: LiveRaceWeekend[] | null = null;
      let isLive = false;

      if (schedRes.status === 'fulfilled') {
        const rawList: JolpicaRaceRaw[] =
          schedRes.value?.MRData?.RaceTable?.Races ?? [];
        const mapped = rawList
          .map(mapJolpicaRace)
          .filter((r): r is LiveRaceWeekend => r !== null);

        if (mapped.length > 0) {
          const nowMs = Date.now();
          // Keep races whose GP finish is still upcoming (within -3h window), plus previous recent rounds if near season finale
          const upcoming = mapped.filter(
            (r) => Date.parse(r.raceIsoUtc) > nowMs - 3 * 3600_000
          );
          if (upcoming.length >= 4) {
            pickedRaces = upcoming.slice(0, 4);
          } else if (upcoming.length > 0) {
            // Put upcoming races first, followed by immediate preceding season rounds so 4 tabs are always rich
            const upcomingSet = new Set(upcoming.map((u) => u.round));
            const recentPrev = mapped
              .filter((m) => !upcomingSet.has(m.round))
              .slice(-(4 - upcoming.length))
              .reverse();
            pickedRaces = [...upcoming, ...recentPrev];
          } else {
            pickedRaces = mapped.slice(-4).reverse();
          }
          isLive = true;
        }
      }

      let standings: LiveStandingItem[] = [];
      if (standRes.status === 'fulfilled') {
        const lists = standRes.value?.MRData?.StandingsTable?.StandingsLists ?? [];
        const rawStandings = lists[0]?.DriverStandings ?? [];
        standings = rawStandings.slice(0, 3).map(
          (item: {
            position?: string;
            points?: string;
            Driver?: { code?: string; familyName?: string };
            Constructors?: { name?: string }[];
          }) => ({
            position: item.position ?? '1',
            code: (item.Driver?.code ?? item.Driver?.familyName?.slice(0, 3) ?? 'DRV').toUpperCase(),
            familyName: item.Driver?.familyName ?? '',
            constructorName: item.Constructors?.[0]?.name ?? '',
            points: item.points ?? '0',
          })
        );
      }

      let weather: LiveTrackWeather | null = null;
      if (
        sessRes.status === 'fulfilled' &&
        weatherRes.status === 'fulfilled' &&
        Array.isArray(sessRes.value) &&
        Array.isArray(weatherRes.value) &&
        sessRes.value.length > 0 &&
        weatherRes.value.length > 0
      ) {
        const s = sessRes.value[sessRes.value.length - 1];
        const w = weatherRes.value[weatherRes.value.length - 1];
        if (typeof w.track_temperature === 'number' && typeof w.air_temperature === 'number') {
          weather = {
            circuitName: s.circuit_short_name ?? s.location ?? 'Circuit',
            countryName: s.country_name ?? '',
            sessionName: s.session_name ?? 'Session',
            trackTempC: w.track_temperature,
            airTempC: w.air_temperature,
            humidityPct: Math.round(Number(w.humidity ?? 0)),
          };
        }
      }

      setState((prev) => ({
        races: pickedRaces ?? prev.races,
        standings,
        weather,
        source: isLive ? 'live' : 'fallback',
        loading: false,
      }));
    }

    load();
    return () => controller.abort();
  }, []);

  return state;
}
