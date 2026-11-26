<script>
  let { team1, team2, match1, match2, league } = $props();
</script>

<article class="flex w-60">
  <div class="flex flex-col flex-1 min-w-0">
    <!-- Team 1 -->
    <div class="flex w-full h-8 bg-ucl-navy hover:bg-ucl-blue">
      {#if Array.isArray(team1)}
        <div class="flex items-center w-full justify-between px-2">
          <div class="flex gap-1.5">
            <span class="text-sm font-bold pt-0.75 w-4"
              >{team1[0].position}</span
            >
            <figure class="flex items-center justify-center w-6">
              <img
                class="h-6"
                src="teams/{team1[0].id}.svg"
                alt={team1[0].name}
              />
            </figure>
            {#if team1.length === 2}
              <span class="w-8">{team1[0].id}</span>
            {:else}
              <span class="tracking-wide truncate uppercase"
                >{team1[0].name}</span
              >
            {/if}
          </div>
          {#if team1.length === 2}
            <span
              class="flex items-center h-4 px-1 pt-px mr-1 text-xs font-bold text-center rounded-full bg-ucl-blue"
              >OR</span
            >
            <div class="flex gap-1.5">
              <span class="text-sm font-bold pt-0.75 w-4"
                >{team1[1].position}</span
              >
              <figure class="flex items-center justify-center w-6">
                <img
                  class="h-6"
                  src="teams/{team1[1].id}.svg"
                  alt={team1[1].name}
                />
              </figure>
              <span class="w-8">{team1[1].id}</span>
            </div>
          {/if}
        </div>
      {/if}
    </div>
    <!-- Team 2 -->
    <div class="flex w-full h-8 bg-ucl-navy75-blue25 hover:bg-ucl-blue">
      {#if Array.isArray(team2)}
        <div class="flex items-center w-full justify-between px-2">
          <div class="flex gap-1.5">
            <span class="text-sm font-bold pt-0.75 w-4"
              >{team2[0].position}</span
            >
            <figure class="flex items-center justify-center w-6">
              <img
                class="h-6"
                src="teams/{team2[0].id}.svg"
                alt={team2[0].name}
              />
            </figure>
            {#if team2.length === 2}
              <span class="w-8">{team2[0].id}</span>
            {:else}
              <span class="tracking-wide truncate uppercase"
                >{team2[0].name}</span
              >
            {/if}
          </div>
          {#if team2.length === 2}
            <span
              class="flex items-center h-4 px-1 pt-px mr-1 text-xs font-bold text-center rounded-full bg-ucl-blue"
              >OR</span
            >
            <div class="flex gap-1.5">
              <span class="text-sm font-bold pt-0.75 w-4"
                >{team2[1].position}</span
              >
              <figure class="flex items-center justify-center w-6">
                <img
                  class="h-6"
                  src="teams/{team2[1].id}.svg"
                  alt={team2[1].name}
                />
              </figure>
              <span class="w-8">{team2[1].id}</span>
            </div>
          {/if}
        </div>
      {/if}
    </div>
  </div>
  {#if Array.isArray(team1) && team1.length === 1 && Array.isArray(team2) && team2.length === 1}
    <div class="shrink-0 flex flex-col w-8 group">
      <span
        class="flex items-center justify-center h-8 group-hover:bg-ucl-blue bg-ucl-navy"
        >0</span
      >
      <span
        class="flex items-center justify-center h-8 group-hover:bg-ucl-blue bg-ucl-navy75-blue25"
        >0</span
      >
    </div>
    <div class="shrink-0 flex flex-col w-8 group">
      <span
        class="flex items-center justify-center h-8 group-hover:bg-ucl-blue bg-ucl-navy"
        >0</span
      >
      <span
        class="flex items-center justify-center h-8 group-hover:bg-ucl-blue bg-ucl-navy75-blue25"
        >0</span
      >
    </div>
  {/if}
</article>
