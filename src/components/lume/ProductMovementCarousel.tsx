import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Package, Plus } from 'lucide-react';
import { Recipe } from '@/types';
import { Button } from '@/components/ui/button';
import type { CarouselApi } from '@/components/ui/carousel';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';

interface ProductMovementCarouselProps {
  recipes: Recipe[];
  symbol: string;
  quantities?: Record<string, number>;
  onAdd: (recipe: Recipe) => void;
}

const ProductMovementCarousel: React.FC<ProductMovementCarouselProps> = ({
  recipes,
  symbol,
  quantities = {},
  onAdd,
}) => {
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [carouselApi, setCarouselApi] = React.useState<CarouselApi>();
  const shouldReduceMotion = useReducedMotion();

  React.useEffect(() => {
    if (!carouselApi) return;
    const updateIndex = () => setActiveIndex(carouselApi.selectedScrollSnap());
    updateIndex();
    carouselApi.on('select', updateIndex);
    carouselApi.on('reInit', updateIndex);
    return () => {
      carouselApi.off('select', updateIndex);
      carouselApi.off('reInit', updateIndex);
    };
  }, [carouselApi]);

  if (recipes.length === 0) {
    return (
      <div className="flex min-h-48 flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card/60 px-6 py-10 text-center">
        <Package className="mb-3 h-10 w-10 text-muted-foreground" />
        <h3 className="text-base font-bold text-foreground">Nenhum produto encontrado</h3>
        <p className="mt-1 text-sm text-muted-foreground">Crie fichas técnicas ou produtos para começar a vender.</p>
      </div>
    );
  }

  return (
    <section aria-label="Menu de produtos" className="min-w-0 space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-sm font-bold text-foreground">Menu de produtos</h3>
        <span className="text-xs font-medium tabular-nums text-muted-foreground">
          {recipes.length} {recipes.length === 1 ? 'produto' : 'produtos'}
        </span>
      </div>

      <Carousel
        opts={{ align: 'start', containScroll: 'trimSnaps', loop: false }}
        setApi={setCarouselApi}
        className="group/product-carousel"
      >
        <CarouselContent className="-ml-3 py-1">
          {recipes.map((recipe, index) => {
            const price = recipe.customPrice || recipe.suggestedPrice || 0;
            const quantity = quantities[recipe.id] || 0;
            const isActive = index === activeIndex;

            return (
              <CarouselItem key={recipe.id} className="basis-[78%] pl-3 sm:basis-1/2 lg:basis-[48%]">
                <motion.div
                  className="h-full"
                  animate={shouldReduceMotion ? { opacity: 1 } : { opacity: isActive ? 1 : 0.88, y: isActive ? 0 : 3 }}
                  transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.28, ease: 'easeOut' }}
                >
                  <div className={`group relative flex h-full flex-col overflow-hidden rounded-xl border bg-card text-left transition-shadow duration-300 hover:shadow-lg hover:shadow-primary/10 ${quantity > 0 ? 'border-primary ring-1 ring-primary/30' : 'border-border'}`}>
                    <div className="relative aspect-[4/3] overflow-hidden bg-secondary">
                      {recipe.imageUrl ? (
                        <img
                          src={recipe.imageUrl}
                          alt={recipe.name}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-muted-foreground">
                          <Package className="h-10 w-10" />
                        </div>
                      )}
                      {recipe.category && (
                        <span className="absolute bottom-2 left-2 max-w-[75%] truncate rounded-md bg-background/90 px-2 py-1 text-[11px] font-semibold text-foreground shadow-sm backdrop-blur-sm">
                          {recipe.category}
                        </span>
                      )}
                      {quantity > 0 && (
                        <span className="absolute right-2 top-2 grid h-7 min-w-7 place-items-center rounded-full bg-primary px-2 text-xs font-bold text-primary-foreground shadow-sm">
                          {quantity}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col gap-2 p-3">
                      <div className="min-h-10">
                        <p className="line-clamp-2 text-sm font-bold leading-snug text-foreground">{recipe.name}</p>
                        {recipe.description && (
                          <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">{recipe.description}</p>
                        )}
                      </div>
                      <div className="mt-auto flex items-center justify-between gap-2">
                        <span className="text-sm font-extrabold tabular-nums text-primary">
                          {symbol} {price.toLocaleString('pt-AO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </span>
                        <Button
                          type="button"
                          size="sm"
                          aria-label={`Adicionar ${recipe.name}`}
                          onClick={() => onAdd(recipe)}
                          className="h-9 shrink-0 px-3 font-bold"
                        >
                          <Plus className="h-4 w-4" />
                          Adicionar
                        </Button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </CarouselItem>
            );
          })}
        </CarouselContent>
        <CarouselPrevious
          aria-label="Produto anterior"
          className="left-2 top-[38%] z-10 h-9 w-9 -translate-y-1/2 border-border bg-background/95 shadow-md hover:bg-background"
        />
        <CarouselNext
          aria-label="Próximo produto"
          className="right-2 top-[38%] z-10 h-9 w-9 -translate-y-1/2 border-border bg-background/95 shadow-md hover:bg-background"
        />
      </Carousel>
    </section>
  );
};

export default ProductMovementCarousel;