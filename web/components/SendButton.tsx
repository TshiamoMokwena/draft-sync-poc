/**
 * SendButton - Button to send message and clear draft
 *
 * Key decisions:
 * - Disabled when draft is empty (no accidental sends)
 * - Clear visual feedback via disabled state
 */
"use client";

import { Button } from "@/components/ui/button";

interface SendButtonProps {
    onSend: () => void;
    disabled: boolean;
}

export function SendButton({ onSend, disabled }: SendButtonProps) {
    return (
        <Button
            onClick={onSend}
            disabled={disabled}
            className="w-full sm:w-auto"
        >
            Send Message
        </Button>
    );
}
