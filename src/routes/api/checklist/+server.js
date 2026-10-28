import checklist from './checklist.json';

export async function GET() {
	return Response.json(checklist);
}
