/**
 * Alpine-gedrag van de chat. Staat hier en niet in de attributen van de view, zodat de chat ook
 * werkt met de CSP-build van Alpine (Livewire `csp_safe`): die voert geen arrow functions,
 * statements of globals als `document` uit in attributen.
 */
function registerAssistantChat(Alpine) {
    // Meescrollen met het antwoord, behalve als de bezoeker zelf terugscrolt om iets na te lezen.
    Alpine.data('assistantMessages', () => ({
        follow: true,

        init() {
            new MutationObserver(() => {
                if (this.follow) {
                    this.$el.scrollTop = this.$el.scrollHeight;
                }
            }).observe(this.$el, { childList: true, subtree: true, characterData: true });
        },

        trackScroll() {
            this.follow = this.$el.scrollHeight - this.$el.scrollTop - this.$el.clientHeight < 40;
        },
    }));

    // Na een antwoord de focus terug in het vraagveld, als de bezoeker niet ergens anders bezig is.
    // Niet op touchscreens: daar zou het toetsenbord steeds opspringen.
    Alpine.data('assistantPrompt', () => ({
        refocus() {
            const active = document.activeElement;

            if (this.$el.contains(active)) {
                return;
            }

            if (active !== document.body && ! this.$el.closest('[data-assistant-chat]').contains(active)) {
                return;
            }

            if (matchMedia('(pointer: coarse)').matches) {
                return;
            }

            this.$el.focus({ preventScroll: true });
        },
    }));
}

if (window.Alpine) {
    registerAssistantChat(window.Alpine);
} else {
    document.addEventListener('alpine:init', () => registerAssistantChat(window.Alpine));
}
