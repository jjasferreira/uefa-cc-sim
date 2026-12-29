<script>
  import Button from "@components/Button.svelte";
  import About from "@components/About.svelte";
  import Pots from "@components/Pots.svelte";
  import Fixtures from "@components/Fixtures.svelte";
  import Matches from "@components/Matches.svelte";
  import Table from "@components/Table.svelte";
  import Knockout from "@components/Knockout.svelte";
  import Footer from "@components/Footer.svelte";

  import teams from "@content/teams.json";
  import competition from "@content/competition.json";

  import ucl from "@assets/icons/ucl.svg?raw";
  import uel from "@assets/icons/uel.svg?raw";

  import { League } from "@assets/League.js";

  let comp = $state("ucl");
  let icon = $state(ucl);
  let swap = $state(uel);
  let title = $state("Champions League Simulator");
  let league = $state.raw(new League(competition["ucl"], teams));
  // League is plain JavaScript, so Svelte can't see it change.
  // Increment this after every action that changes the league.
  let version = $state(0);
  const round = $derived((version, league.round));
  const kopo = $derived((version, league.getKOPOPairings()));
  const ro16 = $derived((version, league.getRO16Pairings()));
  let generated = $state(false);
  let scheduled = $state(false);
  let tab = $state("about");
  let tabMatchweek = $state(1);

  $effect(() => {
    icon = comp === "ucl" ? ucl : uel;
    swap = comp === "ucl" ? uel : ucl;
    title =
      comp === "ucl" ? "Champions League Simulator" : "Europa League Simulator";
    league = new League(competition[comp], teams);
    generated = false;
    scheduled = false;
    tab = "about";
    tabMatchweek = 1;
  });

  async function generateFixtures() {
    league.generateFixtures();
    version++;
    generated = true;
  }

  async function scheduleFixtures() {
    league.scheduleFixtures();
    version++;
    scheduled = true;
  }

  async function playMatchweek(week) {
    league.playMatchweek(week);
    version++;
  }

  async function drawKnockout() {
    if (league.round === 8) {
      league.drawKOPO();
      league.round = 9;
    } else if (league.round === 9) {
      league.drawRO16();
      league.round = 10;
    }
    version++;
  }
</script>

<main
  class="flex flex-col text-white"
  data-ucl={comp === "ucl" || null}
  data-uel={comp === "uel" || null}
>
  <section
    class="relative flex flex-col h-screen items-center overflow-y-auto [-ms-overflow-style:none] scrollbar-none [&::-webkit-scrollbar]:hidden
         ucl:bg-ucl-navy50-blue50 ucl:font-champions
         uel:bg-uel-black50-orange50 uel:font-europa uel:text-[14.5px]"
  >
    <!-- Header -->
    <header
      class="transition-all duration-300 ease-in-out sticky top-0 z-10 flex flex-col items-center w-full bg-ucl-navy uel:bg-black py-1.5"
    >
      <!-- Title -->
      <div class="flex items-center gap-1.5 px-4 h-8 my-1.5">
        <div class="w-8 px-px ucl:py-px uel:pb-0.5">
          {@html icon}
        </div>
        <p class="text-4xl tracking-[0.015em] font-champions-display pb-0.75">
          {title}
        </p>
      </div>
      <!-- Navbar -->
      <div
        class="max-w-full overflow-x-auto scrollbar-none px-4 py-1.5 flex gap-2"
      >
        <Button bind:tab id="about" onclick={() => (tab = "about")} />
        <Button bind:tab id="pots" onclick={() => (tab = "pots")} />
        <Button bind:tab id="fixtures" onclick={() => (tab = "fixtures")} />
        <Button
          bind:tab
          id="matches"
          onclick={() => (tab = "matches")}
          add={!generated
            ? "!pointer-events-none !border-ucl-silver !text-ucl-silver"
            : ""}
        />
        <Button bind:tab id="table" onclick={() => (tab = "table")} />
        <Button
          bind:tab
          id="knockout"
          onclick={() => (tab = "knockout")}
          add={round < 8
            ? "!pointer-events-none !border-ucl-silver !text-ucl-silver"
            : ""}
        />

        <button
          class="transition-all duration-300 ease-in-out flex justify-center items-center ucl:pb-px h-8 min-w-8 border-[1.75px] rounded-full cursor-pointer bg-ucl-navy border-ucl-cyan uel:bg-black uel:border-uel-orange"
          onclick={() => (comp = comp === "ucl" ? "uel" : "ucl")}
        >
          <div class="w-6">
            {@html swap}
          </div>
        </button>
      </div>
    </header>

    {#if tab === "about"}
      <About teams={league.teams} />
    {:else if tab === "pots"}
      <Pots pots={league.pots} teams={league.teams} />
    {:else if tab === "fixtures"}
      {#if !generated}
        <div class="mt-1.5 py-1.5">
          <Button id="generate" onclick={() => generateFixtures()} />
        </div>
      {:else}
        <Fixtures
          pots={league.pots}
          teams={league.teams}
          matches={league.matches}
          {scheduled}
          {round}
        />
      {/if}
    {:else if tab === "matches"}
      {#if !scheduled}
        <div class="mt-1.5 py-1.5">
          <Button id="schedule" onclick={() => scheduleFixtures()} />
        </div>
      {:else}
        <div
          class="max-w-full min-h-11 overflow-x-auto scrollbar-none px-3 mt-1.5 py-1.5 flex gap-2"
        >
          {#each Array(8) as _, i}
            <Button
              bind:tab={tabMatchweek}
              id={i + 1}
              onclick={() => (tabMatchweek = i + 1)}
              add={round >= i + 1
                ? "border-ucl-green! text-ucl-navy! bg-ucl-green!"
                : ""}
            />
          {/each}
        </div>
        <h3>Matchweek {tabMatchweek}</h3>
        <div class="py-1.5">
          <Button
            id="play"
            onclick={() => playMatchweek(tabMatchweek)}
            add={round !== tabMatchweek - 1
              ? "pointer-events-none! border-ucl-silver! text-ucl-silver!"
              : ""}
          />
        </div>
        <Matches
          {tabMatchweek}
          rounds={league.rounds}
          matches={league.matches}
          teams={league.teams}
          {round}
        />
      {/if}
    {:else if tab === "table"}
      <Table
        table={league.table}
        teams={league.teams}
        matches={league.matches}
      />
    {:else if tab === "knockout"}
      <div class="mt-1.5 py-1.5">
        <Button id="draw" onclick={() => drawKnockout()} />
      </div>
      <Knockout {kopo} {ro16} />
    {/if}

    <!-- <Footer /> -->
  </section>
</main>
