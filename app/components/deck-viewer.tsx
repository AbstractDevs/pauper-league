import { useEffect, useId, useRef, useState } from "react";
import { Button } from "~/components/ui/button";
import { cardCount, type DeckCard, type groupMainDeck } from "~/domain/deck";
import { useArtworkImage } from "~/lib/use-artwork-image";

function CardImage({ card }: { card: DeckCard }) {
  const source = card.preview?.image;
  const { failed, imageProps } = useArtworkImage(source);
  if (!source || failed)
    return <p className="data-note">Card image unavailable.</p>;
  return (
    <img
      {...imageProps}
      className="deck-preview-image"
      src={source}
      alt={`${card.name} card`}
      width={488}
      height={680}
    />
  );
}

function ManaSymbol({ symbol }: { symbol: string }) {
  const value = symbol.slice(1, -1);
  const source = `https://svgs.scryfall.io/card-symbols/${encodeURIComponent(value.replaceAll("/", ""))}.svg`;
  const { failed, imageProps } = useArtworkImage(source);

  return failed ? (
    <span className="deck-mana-fallback" aria-hidden="true">
      {value}
    </span>
  ) : (
    <img
      {...imageProps}
      src={source}
      alt=""
      loading="lazy"
      width={16}
      height={16}
    />
  );
}

function CardRows({
  cards,
  showPreview,
  openPreview,
}: {
  cards: readonly DeckCard[];
  showPreview: (card: DeckCard) => void;
  openPreview: (card: DeckCard) => void;
}) {
  return (
    <ul className="deck-card-rows">
      {cards.map((card) => {
        const manaCost = card.preview?.manaCost;
        const symbols = manaCost?.match(/\{[^}]+\}/g) ?? [];
        return (
          <li key={card.name}>
            <button
              type="button"
              aria-haspopup="dialog"
              onPointerEnter={(event) => {
                if (event.pointerType !== "touch") showPreview(card);
              }}
              onFocus={() => showPreview(card)}
              onClick={() => openPreview(card)}
            >
              <span className="deck-card-quantity">{card.quantity}</span>
              <span className="deck-card-name">{card.name}</span>
              {symbols.length > 0 && (
                <span className="deck-mana-cost">
                  <span className="sr-only">Mana cost {manaCost}</span>
                  {symbols.map((symbol, index) => (
                    <ManaSymbol key={`${index}-${symbol}`} symbol={symbol} />
                  ))}
                </span>
              )}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export function DeckViewer({
  main,
  sideboard,
}: {
  main: ReturnType<typeof groupMainDeck>;
  sideboard: readonly DeckCard[];
}) {
  const [preview, setPreview] = useState<DeckCard>();
  const [dialogCard, setDialogCard] = useState<DeckCard>();
  const dialog = useRef<HTMLDialogElement>(null);
  const rail = useRef<HTMLElement>(null);
  useEffect(() => {
    if (dialogCard) dialog.current?.showModal();
  }, [dialogCard]);
  const id = useId();
  const rowActions = {
    showPreview(card: DeckCard) {
      if (rail.current?.getClientRects().length) setPreview(card);
    },
    openPreview: setDialogCard,
  };
  return (
    <div className="deck-viewer section-block">
      <div className="deck-boards">
        <section aria-labelledby={`${id}-main`}>
          <h2 id={`${id}-main`}>
            Main deck{" "}
            <span>{cardCount(main.flatMap((group) => group.entries))}</span>
          </h2>
          {!main.length && <p>No cards captured.</p>}
          {main.map(({ type, entries }) => (
            <section key={type} className="deck-card-group">
              <h3>
                {type} <span>{cardCount(entries)}</span>
              </h3>
              <CardRows cards={entries} {...rowActions} />
            </section>
          ))}
        </section>
        <section aria-labelledby={`${id}-sideboard`}>
          <h2 id={`${id}-sideboard`}>
            Sideboard <span>{cardCount(sideboard)}</span>
          </h2>
          {sideboard.length ? (
            <CardRows cards={sideboard} {...rowActions} />
          ) : (
            <p>No cards captured.</p>
          )}
        </section>
      </div>
      <aside ref={rail} className="deck-preview-rail" aria-label="Card preview">
        <p className="eyebrow">Card preview</p>
        {preview ? (
          <>
            <p className="deck-preview-title">{preview.name}</p>
            <CardImage key={preview.name} card={preview} />
          </>
        ) : (
          <p className="data-note">Hover over or focus a card to preview it.</p>
        )}
      </aside>
      <dialog
        ref={dialog}
        className="detail-dialog deck-preview-dialog"
        aria-labelledby={`${id}-preview`}
        onClose={() => setDialogCard(undefined)}
      >
        <div className="deck-dialog-heading">
          <h2 id={`${id}-preview`}>{dialogCard?.name}</h2>
          <Button
            type="button"
            variant="outline"
            onClick={() => dialog.current?.close()}
          >
            Close
          </Button>
        </div>
        {dialogCard && (
          <>
            <CardImage key={dialogCard.name} card={dialogCard} />
            {dialogCard.preview && (
              <a href={dialogCard.preview.url}>View on Scryfall</a>
            )}
          </>
        )}
      </dialog>
    </div>
  );
}
