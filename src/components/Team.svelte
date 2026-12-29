<script>
  let { team, onClose } = $props();
</script>

<section
  class="fixed inset-0 z-50 flex items-center justify-center"
  style="--team-color: {team.primary};
         --team-dark-color: color-mix(in srgb, {team.primary}, black 15%)"
>
  <!-- Backdrop -->
  <button
    type="button"
    aria-label="Close"
    onclick={onClose}
    class="absolute inset-0 bg-black/25 backdrop-blur-sm"
  ></button>
  <div
    class="relative w-full max-w-md p-6 shadow-xl bg-(--team-dark-color) rounded-xl"
    style="color: oklch(from var(--team-dark-color) clamp(0, (0.6 - l) * 1000, 1) 0 0)"
  >
    <!-- Close -->
    <button
      type="button"
      aria-label="Close"
      onclick={onClose}
      class="absolute z-10 flex items-center justify-center w-8 h-8 text-white transition rounded-full cursor-pointer top-3 right-3 bg-black/50 hover:bg-black/75"
    >
      ✕
    </button>
    <div
      class="flex flex-col items-center justify-between pb-3 border-b border-gray-200"
    >
      <!-- Logo -->
      <div class="flex justify-center w-32 h-32 p-2 bg-black bg-opacity-50">
        <img class="h-full" src="teams/{team.id}.svg" alt={team.name} />
      </div>
      <!-- Name -->
      <h1 class="text-3xl font-bold">{team.name}</h1>
      <!-- countries -->
      <div class="flex items-center gap-1">
        <div
          class="flex w-5 h-5 overflow-hidden border-2 rounded-full border-silver"
        >
          <img
            class="object-cover"
            src="countries/{team.country}.svg"
            alt={team.country}
          />
        </div>
        <p class="text-md">{team.country}</p>
      </div>
    </div>
    <!-- Top part -->
    <div class="">
      <!-- Content -->
      <div class="absolute bottom-6 left-3"></div>
      <!-- Player -->
      <img
        class="absolute translate-x-16"
        src="players/{team.id}.webp"
        alt={team.name}
      />
    </div>
    <div class="mt-3">
      <p><strong>Ground:</strong> {team.ground}</p>
      <p><strong>Coefficient:</strong> {team.coefficient}</p>
      <p><strong>Pot:</strong> {team.pot}</p>
      <p><strong>Points:</strong> {team.points}</p>
      <p>Matches Played: {team.matchesPlayed}</p>
    </div>
  </div>
</section>
