<script>
  import check from "@assets/icons/check.svg?raw";
  import minus from "@assets/icons/minus.svg?raw";
  import x from "@assets/icons/x.svg?raw";

  let { table, teams, matches } = $props();
</script>

<section
  class="relative w-full overflow-auto scrollbar-none [&::-webkit-scrollbar]:hidden"
>
  <div class="sticky top-0 z-20 h-5.5 w-full bg-ucl-navy uel:bg-black"></div>

  <table class="mx-auto max-w-full min-w-max -mt-5.5">
    <thead>
      <tr class="text-sm uel:text-[13px]">
        <th
          class="sticky top-0 left-0 z-30 pb-0.5 px-3 text-start min-w-32 bg-ucl-navy uel:bg-black"
        >
          Club
        </th>
        <th class="sticky top-0 z-20 pb-0.5 text-center min-w-8">MP</th>
        <th class="sticky top-0 z-20 pb-0.5 text-center min-w-8">W</th>
        <th class="sticky top-0 z-20 pb-0.5 text-center min-w-8">D</th>
        <th class="sticky top-0 z-20 pb-0.5 text-center min-w-8">L</th>
        <th class="sticky top-0 z-20 pb-0.5 text-center min-w-8 font-extrabold"
          >Pts</th
        >
        <th class="sticky top-0 z-20 pb-0.5 text-center min-w-8">GF</th>
        <th class="sticky top-0 z-20 pb-0.5 text-center min-w-8">GA</th>
        <th class="sticky top-0 z-20 pb-0.5 text-center min-w-8">GD</th>
        <th
          class="sticky top-0 z-20 pb-0.5 text-center min-w-24 bg-ucl-navy uel:bg-black"
          >Performance</th
        >
      </tr>
    </thead>
    <tbody>
      {#each table as teamid, i}
        {@const team = teams.get(teamid)}
        <tr
          class="group h-10 text-center transition-colors cursor-pointer odd:bg-ucl-navy75-blue25 even:bg-ucl-navy50-blue50 hover:bg-ucl-blue uel:odd:bg-uel-black75-orange25 uel:even:bg-uel-black50-orange50 uel:hover:bg-uel-aerospace {i ===
          7
            ? 'border-b-2 border-ucl-cyan/50'
            : ''} {i === 23 ? 'border-b-2 border-ucl-yellow/50' : ''}"
        >
          <td
            class="sticky transition-colors left-0 z-5 group-odd:bg-ucl-navy75-blue25 group-even:bg-ucl-navy50-blue50 uel:group-odd:bg-uel-black75-orange25 group-hover:bg-ucl-blue uel:group-even:bg-uel-black50-orange50 uel:group-hover:bg-uel-aerospace border-l-5 {i <
            8
              ? 'border-ucl-cyan'
              : i < 24
                ? 'border-ucl-yellow'
                : 'border-ucl-red'}"
          >
            <div class="flex h-6 px-3">
              <div class="flex items-center justify-start w-6.5">
                <p>{i + 1}</p>
              </div>
              <div class="flex justify-center w-6">
                <img class="h-full" src="teams/{team.id}.svg" alt={team.name} />
              </div>
              <p class="flex items-center ml-1.75">{team.name}</p>
            </div>
          </td>
          <td>{team.matchesPlayed}</td>
          <td>{team.wins}</td>
          <td>{team.draws}</td>
          <td>{team.losses}</td>
          <td class="font-bold">{team.points}</td>
          <td>{team.goalsFor}</td>
          <td>{team.goalsAgainst}</td>
          <td>{team.goalsFor - team.goalsAgainst}</td>
          <td class="flex items-center h-10 gap-px pl-2 pr-4">
            {#each team.matches
              .map((matchid) => matches.get(matchid))
              .filter((m) => m.played)
              .sort((a, b) => a.round - b.round) as m, i}
              {@const result =
                m.homeGoals === m.awayGoals
                  ? "D"
                  : (team.id === m.home) & (m.homeGoals > m.awayGoals) ||
                      (team.id === m.away) & (m.awayGoals > m.homeGoals)
                    ? "W"
                    : "L"}
              <div class="flex flex-col items-center justify-center">
                <div
                  class="relative flex items-center justify-center w-3.75 h-3.75 {result ===
                  'W'
                    ? 'text-ucl-green'
                    : result === 'L'
                      ? 'text-ucl-red'
                      : 'text-ucl-silver'}
                      {i === team.matchesPlayed - 1
                    ? 'w-4.5 h-4.5'
                    : 'w-3.75 h-3.75'}"
                >
                  <div
                    class="absolute w-3/5 rounded-full h-3/5 bg-ucl-navy"
                  ></div>
                  <span class="absolute inset-0">
                    {#if result === "W"}
                      {@html check}
                    {:else if result === "L"}
                      {@html x}
                    {:else}
                      {@html minus}
                    {/if}
                  </span>
                </div>
                {#if i === team.matchesPlayed - 1}
                  <div
                    class="w-3/4 h-0.5 rounded-full {result === 'W'
                      ? 'bg-ucl-green'
                      : result === 'L'
                        ? 'bg-ucl-red'
                        : 'bg-ucl-silver'}"
                  ></div>
                {/if}
              </div>
            {/each}
          </td>
        </tr>
      {/each}
    </tbody>
  </table>
</section>
