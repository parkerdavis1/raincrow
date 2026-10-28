import weather from './weather.json';

export async function GET() {
	return Response.json(weather);
}
