<script>
  import Team from "@components/Team.svelte";
  let { teams } = $props();
  let countries = $derived(
    Object.entries(
      Array.from(teams.entries()).reduce((acc, [id, team]) => {
        if (!acc[team.country]) acc[team.country] = [];
        acc[team.country].push(id);
        return acc;
      }, {}),
    ).sort((a, b) => b[1].length - a[1].length),
  );
  let selected = $state(null);
</script>

<section class="flex flex-col gap-2 mt-3.5">
  {#each countries as [countryid, teamids]}
    <ul class="flex rounded-full bg-black ucl:bg-ucl-navy gap-0.75 p-0.75 pr-3">
      <div class="p-1.5">
        <img
          class="rounded-full h-9 w-9 border-3 border-ucl-silver"
          src="countries/{countryid}.svg"
          alt={countryid}
        />
      </div>
      {#each teamids as teamid}
        {@const team = teams.get(teamid)}
        <button
          class="p-1.5 cursor-pointer
          "
          onclick={() => (selected = teamid)}
        >
          <div
            class="flex items-center justify-center w-9 transition duration-200 transform-gpu will-change-transform hover:scale-110 hover:filter-[drop-shadow(0_0_7.5px_var(--team-color))]"
          >
            <img class="h-9" src="teams/{teamid}.svg" alt={teamid} />
          </div>
        </button>
      {/each}
    </ul>
  {/each}
</section>

{#if selected}
  <Team team={teams.get(selected)} onClose={() => (selected = null)} />
{/if}
