import location from './location.json';

export async function GET() {
	return Response.json(location);
}
