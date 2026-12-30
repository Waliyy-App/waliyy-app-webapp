import axios from 'axios';
import { sendContactMessage } from './contactService';

jest.mock('axios', () => ({ post: jest.fn() }));

describe('sendContactMessage', () => {
  beforeEach(() => {
    axios.post.mockReset();
  });

  test('posts the expected JSON body and content type to the API contact route', async () => {
    const payload = {
      name: 'Amina Visitor',
      email: 'amina@example.com',
      message: 'Please contact me.',
    };
    axios.post.mockResolvedValue({ data: { accepted: true } });

    await expect(sendContactMessage(payload)).resolves.toEqual({ accepted: true });
    expect(axios.post).toHaveBeenCalledWith(
      `${(process.env.REACT_APP_API_BASE_URL || 'https://api.waliyyapp.com/api/v1').replace(/\/+$/, '')}/contact`,
      payload,
      expect.objectContaining({
        headers: { 'Content-Type': 'application/json' },
      })
    );
  });
});