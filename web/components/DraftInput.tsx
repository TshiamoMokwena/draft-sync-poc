/**
 * DraftInput - Text input for composing drafts
 *
 * Key decisions:
 * - Uses shadcn Textarea for consistent styling
 * - Controlled component - value comes from parent
 * - Shows which conversation is being edited
 */
"use client";

import { Textarea } from "@/components/ui/textarea";

interface DraftInputProps {
    value: string;
    onChange: (value: string) => void;
    conversationName: string;
}

export function DraftInput({
    value,
    onChange,
    conversationName,
}: DraftInputProps) {
    return (
        <div className="flex flex-col gap-2">
            <label
                htmlFor="draft-input"
                className="text-sm font-medium text-muted-foreground"
            >
                Message in #{conversationName}
            </label>
            <Textarea
                id="draft-input"
                placeholder="Type your message..."
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="min-h-[120px] resize-none"
            />
        </div>
    );
}
