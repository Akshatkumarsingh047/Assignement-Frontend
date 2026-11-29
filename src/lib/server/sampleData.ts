/**
 * Fictional sample content, used when no API key is configured (and as a fallback when a
 * live provider fails). All names, people and events here are invented.
 */
import type { Category, ContentItem, ContentType } from '@/types/content';

type Seed = [title: string, description: string];

const NEWS: Record<Category, Seed[]> = {
  technology: [
    ['Open-source chip design tools reach a new milestone', 'A volunteer-led toolchain can now take a small processor from code to manufacturable layout.'],
    ['Browsers add faster on-device translation', 'Pages can be translated locally, keeping text on the reader’s own machine.'],
    ['Repairable laptop maker expands its parts store', 'Owners can order hinges, ports and batteries with step-by-step guides.'],
    ['Developers rethink dashboards for accessibility', 'Teams report that keyboard-first design improves speed for every user.'],
    ['Battery startup shows ten-minute charging prototype', 'The company says more cycle testing is needed before mass production.'],
    ['City trials open data portal for transit feeds', 'Live bus positions are now available to anyone building travel apps.'],
  ],
  sports: [
    ['Underdogs force a decider with late equaliser', 'A stoppage-time header keeps the title race alive for one more week.'],
    ['Young sprinter breaks national junior record', 'The 18-year-old credits a new start routine for the breakthrough.'],
    ['Cricket academy opens free coaching for girls', 'The weekend programme covers batting, bowling and fitness.'],
    ['Marathon organisers add a wheelchair-first wave', 'The change gives racers a clear course and dedicated timing.'],
    ['Chess league returns with faster time controls', 'Organisers hope shorter games will draw a bigger online audience.'],
    ['Hockey side rebuilds around its defence', 'A patient passing game has cut goals conceded by half this season.'],
  ],
  finance: [
    ['Small lenders simplify loan paperwork', 'Digital forms cut the average approval time for shop owners.'],
    ['Index funds explained for first-time savers', 'What fees, diversification and time horizon mean in practice.'],
    ['Payments network tests offline transactions', 'The pilot targets areas where mobile signal is unreliable.'],
    ['Household budgets adjust to seasonal prices', 'Analysts suggest tracking essentials separately from one-off spending.'],
    ['Green bond issue draws strong interest', 'Proceeds are earmarked for rooftop solar and water projects.'],
    ['Startups face a longer road to funding', 'Investors are asking for clearer paths to profit before committing.'],
  ],
  entertainment: [
    ['Indie film festival announces its line-up', 'Forty features from first-time directors will screen over six days.'],
    ['Streaming series wraps filming in the hills', 'The cast shared that most scenes were shot on location.'],
    ['Folk ensemble sells out a surprise tour', 'Added dates in smaller towns were gone within an afternoon.'],
    ['Game studio delays release to polish combat', 'The team says player feedback shaped a deeper overhaul.'],
    ['Classic cinema restores a lost soundtrack', 'Archivists rebuilt the score from two damaged reels.'],
    ['Comedy night supports local libraries', 'Ticket sales will fund new children’s reading corners.'],
  ],
  health: [
    ['Short walking breaks help desk workers', 'Participants in a workplace programme reported less afternoon fatigue.'],
    ['Clinics expand evening appointment hours', 'The change aims to serve people who cannot leave work during the day.'],
    ['Sleep researchers highlight regular wake times', 'A consistent morning schedule was linked with better rest.'],
    ['Community kitchens teach balanced cooking', 'Free classes focus on affordable seasonal ingredients.'],
    ['Heat safety plans roll out before summer', 'Shaded rest points and water stations will open across the district.'],
    ['Hearing checks come to schools', 'Early screening helps teachers support students sooner.'],
  ],
  science: [
    ['Students spot a variable star in archive images', 'Their finding is now being checked by a university observatory.'],
    ['Coral nursery reports encouraging survival rates', 'Divers will keep monitoring the reef through the warm season.'],
    ['New sensor maps soil moisture field by field', 'Farmers can water only the patches that need it.'],
    ['Museum opens a hands-on physics gallery', 'Visitors can launch, spin and measure their own experiments.'],
    ['Bird count shows wetlands recovering', 'Volunteers logged several species that had been absent for years.'],
    ['Researchers 3D-print a low-cost microscope', 'The design files are free for classrooms to reproduce.'],
  ],
};

const MOVIES: Record<Category, Seed[]> = {
  technology: [['The Last Compiler', 'A retired engineer must debug the system that runs her city.'], ['Signal Garden', 'Two radio hobbyists decode a message nobody meant to send.'], ['Offline', 'A week without networks changes one family for good.']],
  sports: [['Extra Over', 'A village cricket team gets one shot at the state final.'], ['The Long Lane', 'A swimmer returns to the pool after a decade away.'], ['Second Half', 'A coach rebuilds a club, and herself.']],
  finance: [['Margin of Hope', 'A bank clerk uncovers a quiet fraud and a louder conscience.'], ['The Ledger', 'Siblings inherit a failing shop and a mysterious account book.'], ['Floor Price', 'An auction-house thriller where every bid hides a motive.']],
  entertainment: [['Encore at Midnight', 'A forgotten singer is offered one final stage.'], ['Paper Lanterns', 'A travelling theatre troupe finds a home during monsoon.'], ['The Projectionist', 'The last reel in town holds an unexpected story.']],
  health: [['Night Shift', 'Three nurses and one very long storm.'], ['Breathe Easy', 'A runner with asthma trains for the impossible.'], ['The Remedy Road', 'A village doctor crosses mountains to reach her patients.']],
  science: [['Orbit of Kindness', 'A lone astronaut befriends a ground controller she has never met.'], ['Tide Tables', 'A marine biologist races a rising sea.'], ['Starfield School', 'Children build a telescope and see further than expected.']],
};

const SOCIAL: Record<Category, Seed[]> = {
  technology: [['@dev_meera', 'Shipped dark mode with nothing but CSS custom properties. So much cleaner. #technology #webdev'], ['@buildwithsam', 'Debouncing the search box cut our request count dramatically. #webdev #performance'], ['@circuit_club', 'Weekend soldering workshop was a full house! #technology #maker']],
  sports: [['@pitchside_ana', 'What a finish. I have no voice left. #sports #matchday'], ['@run_with_ravi', 'First 10k done. Slow, happy and proud. #running #sports'], ['@courtvision', 'Footwork drills every morning this month. #training #sports']],
  finance: [['@paisa_notes', 'Automate your savings first, then budget the rest. #finance #savings'], ['@ledger_lee', 'Read the fee table before the marketing page. #finance #investing'], ['@smallshop_sia', 'Our first month fully on digital payments! #finance #smallbusiness']],
  entertainment: [['@frame_by_frame', 'That long take in the second act deserves applause. #movies #entertainment'], ['@vinyl_vik', 'Found a first pressing at the flea market today. #music #entertainment'], ['@stage_left', 'Rehearsals start Monday and I cannot wait. #theatre #entertainment']],
  health: [['@stretch_daily', 'Five minutes of mobility between meetings. Your back will thank you. #health #wellness'], ['@greenplate', 'Seasonal greens are in. Lunch just got better. #health #cooking'], ['@calm_corner', 'Logging off an hour before bed this week. #wellness #sleep']],
  science: [['@night_sky_nia', 'Clear skies tonight: Jupiter was brilliant. #science #astronomy'], ['@fieldnotes_om', 'Counted 31 bird species before breakfast. #science #birding'], ['@lab_bench', 'A failed experiment is still data. #science #research']],
};

const STUDIOS: Record<ContentType, Record<Category, string>> = {
  news: { technology: 'Circuit Daily', sports: 'The Touchline', finance: 'Ledger Wire', entertainment: 'Marquee Post', health: 'Wellbeing Today', science: 'Field Journal' },
  movie: { technology: 'Sci-Fi', sports: 'Sports drama', finance: 'Thriller', entertainment: 'Music drama', health: 'Drama', science: 'Adventure' },
  social: { technology: '', sports: '', finance: '', entertainment: '', health: '', science: '' },
};

/** Fixed reference point keeps sample data deterministic between server, tests and reloads. */
const EPOCH = Date.UTC(2026, 10, 28, 12, 0, 0);

const hashtagsIn = (text: string) => [...text.matchAll(/#(\w+)/g)].map((m) => m[1].toLowerCase());

function build(type: ContentType, table: Record<Category, Seed[]>): ContentItem[] {
  return (Object.keys(table) as Category[]).flatMap((category, c) =>
    table[category].map(([first, description], i) => {
      const social = type === 'social';
      const text = social ? description.replace(/\s#\w+/g, '') : description;
      const id = `sample-${type}-${category}-${i}`;
      return {
        id,
        type,
        category,
        title: social ? text : first,
        description: text,
        imageUrl: `/api/cover?category=${category}&type=${type}&seed=${i}`,
        source: social ? first : STUDIOS[type][category],
        publishedAt: new Date(EPOCH - (i * 7 + c) * 3_600_000).toISOString(),
        popularity: 40 + ((i * 37 + c * 17 + type.length * 11) % 60),
        ...(social ? { hashtags: hashtagsIn(description) } : {}),
      } satisfies ContentItem;
    }),
  );
}

export const SAMPLE: Record<ContentType, ContentItem[]> = {
  news: build('news', NEWS),
  movie: build('movie', MOVIES),
  social: build('social', SOCIAL),
};
