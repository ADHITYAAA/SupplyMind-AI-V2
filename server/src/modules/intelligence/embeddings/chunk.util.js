const CHUNK_SIZE_WORDS = 250;
const CHUNK_OVERLAP_WORDS = 40;

class ChunkUtil {

    /*
    =====================================
    Split Text Into Overlapping
    Word-Based Chunks
    (~250 Words Per Chunk,
    ~40 Word Overlap)
    =====================================
    */

    split(text) {

        if (!text || !text.trim()) {

            return [];

        }

        const words =
            text
                .replace(/\s+/g, " ")
                .trim()
                .split(" ");

        if (words.length <= CHUNK_SIZE_WORDS) {

            return [

                {

                    chunkIndex: 0,
                    text: words.join(" ")

                }

            ];

        }

        const chunks = [];

        const step =
            CHUNK_SIZE_WORDS - CHUNK_OVERLAP_WORDS;

        let chunkIndex = 0;

        for (

            let start = 0;
            start < words.length;
            start += step

        ) {

            const chunkWords =
                words.slice(

                    start,
                    start + CHUNK_SIZE_WORDS

                );

            if (chunkWords.length === 0) {

                break;

            }

            chunks.push({

                chunkIndex,
                text: chunkWords.join(" ")

            });

            chunkIndex++;

            /*
            =====================================
            Stop Once The Last Chunk
            Reaches The End Of The Text
            =====================================
            */

            if (start + CHUNK_SIZE_WORDS >= words.length) {

                break;

            }

        }

        return chunks;

    }

}

export default new ChunkUtil();
