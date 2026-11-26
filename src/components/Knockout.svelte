<script>
  import KnockoutTie from "@components/KnockoutTie.svelte";

  let { league } = $props();

  const kopo = $derived(league.getKOPOPairings());
  const ro16 = $derived(league.getRO16Pairings());
</script>

<section class="max-w-full px-8 overflow-x-auto scrollbar-none">
  <div class="flex gap-8">
    <!-- KO Play-offs -->
    <div class="flex flex-col gap-8 mb-8">
      <p class="text-sm font-semibold text-center bg-ucl-green text-ucl-navy">
        KO PLAY-OFFS
      </p>
      {#each kopo as tie}
        <KnockoutTie team1={tie.team1} team2={tie.team2} />
      {/each}
    </div>

    <!-- Round of 16 -->
    <div class="flex flex-col gap-8 mb-8">
      <p class="text-sm font-semibold text-center bg-ucl-magenta">
        ROUND OF 16
      </p>
      {#each ro16 as tie}
        <KnockoutTie team2={tie.team2} />
      {/each}
    </div>

    <!-- Quarter-finals -->
    <div class="flex flex-col">
      <p class="text-sm font-semibold text-center bg-ucl-cyan text-ucl-navy">
        QUARTER-FINALS
      </p>
      <div class="flex flex-col justify-between h-full py-20">
        {#each Array(4) as _}
          <KnockoutTie />
        {/each}
      </div>
    </div>

    <!-- Semi-finals -->
    <div class="flex flex-col">
      <p class="text-sm font-semibold text-center bg-ucl-purple">SEMI-FINALS</p>
      <div class="flex flex-col justify-between h-full py-44">
        {#each Array(2) as _}
          <KnockoutTie />
        {/each}
      </div>
    </div>

    <!-- Final -->
    <div class="flex flex-col">
      <p class="text-sm font-semibold text-center bg-ucl-yellow text-ucl-navy">
        FINAL
      </p>
      <div class="flex flex-col justify-center h-full">
        <KnockoutTie />
      </div>
    </div>
  </div>
</section>
