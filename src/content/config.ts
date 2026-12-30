import { defineCollection, z } from 'astro:content';

const schema = z.object({
	title: z.string(),
	description: z.string(),
	// What search results show, when the title and description on the page are too long for them.
	seoTitle: z.string().max(68).optional(),
	seoDescription: z.string().max(160).optional(),
	pubDate: z.date(),
	updatedDate: z.date().optional(),
	tags: z.array(z.string()).optional(),
	severity: z.string().optional(),
});

// English articles live in research/, their Portuguese twins in researchPt/ under the same slug.
const research = defineCollection({ type: 'content', schema });
const researchPt = defineCollection({ type: 'content', schema });

export const collections = { research, researchPt };
