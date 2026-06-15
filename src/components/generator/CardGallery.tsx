import { Grid } from "../layout/Grid";
import { Stack } from "../layout/Stack";
import { useGeneratorStore, CardType } from "../../stores/generatorStore";

const galleryItems: { id: CardType; title: string; description: string; previewColor: string }[] = [
  {
    id: 'profile',
    title: 'Profile Card',
    description: 'Overview of GitHub profile stats.',
    previewColor: 'bg-blue-500/10 border-blue-500/20 text-blue-600 dark:text-blue-400',
  },
  {
    id: 'contributions',
    title: 'Contribution Card',
    description: 'Contribution activity visualization.',
    previewColor: 'bg-green-500/10 border-green-500/20 text-green-600 dark:text-green-400',
  },
  {
    id: 'streak',
    title: 'Streak Card',
    description: 'Current contribution streak insights.',
    previewColor: 'bg-orange-500/10 border-orange-500/20 text-orange-600 dark:text-orange-400',
  },
  {
    id: 'repository',
    title: 'Top Repository Card',
    description: 'Highlights best-performing repository.',
    previewColor: 'bg-purple-500/10 border-purple-500/20 text-purple-600 dark:text-purple-400',
  }
];

export function CardGallery() {
  const { selectedCard, setSelectedCard } = useGeneratorStore();

  return (
    <Stack gap="xl">
      <Stack gap="sm">
        <h2 className="text-xl font-bold tracking-tight">Card Gallery</h2>
        <p className="text-muted-foreground">Discover and switch between different card visualizations.</p>
      </Stack>
      
      <Grid cols={1} gap="lg" className="md:grid-cols-2 lg:grid-cols-4">
        {galleryItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setSelectedCard(item.id)}
            className="text-left w-full focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xl"
          >
            <div 
              className={`p-6 transition-all h-full rounded-xl border bg-card text-card-foreground ${
                selectedCard === item.id 
                  ? "ring-2 ring-primary border-primary shadow-sm" 
                  : "border-border hover:border-primary/50 hover:bg-muted/30"
              }`}
            >
              <Stack gap="md">
                <div className={`w-12 h-12 rounded-2xl border flex items-center justify-center ${item.previewColor}`}>
                  <div className="w-6 h-6 bg-current rounded-md opacity-20" />
                </div>
                <Stack gap="sm">
                  <h3 className="text-base font-medium">{item.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {item.description}
                  </p>
                </Stack>
              </Stack>
            </div>
          </button>
        ))}
      </Grid>
    </Stack>
  );
}
