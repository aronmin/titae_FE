import {
  ApiResponse,
  PopularPostRes,
  WritePostReq,
  PostRes,
  CommentRes,
  MyInfo,
} from '../types/boardType';
const API = process.env.NEXT_PUBLIC_API_BASE_URL || '';

export const boardApi = {
  // 인기글 리스트
  getPopularPosts: async (): Promise<PopularPostRes[]> => {
    const res = await fetch(API + '/api/community/posts/top', {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
      credentials: 'include',
    });

    if (!res.ok) {
      throw new Error('인기글 요청 실패');
    }

    const json: ApiResponse<PopularPostRes[]> = await res.json();
    return json.data;
  },

  // 게시글 작성
  postBoardCreate: async (body: WritePostReq): Promise<PostRes> => {
    const res = await fetch(API + '/api/community/posts', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      throw new Error('게시글 작성 실패');
    }

    const json: ApiResponse<PostRes> = await res.json();
    return json.data;
  },

  // 게시판 게시글 카테고리별 조회
  getPostsByCategory: async (
    category: 'MY_STORE' | 'CHALLENGE' | 'FREE',
    page = 1,
    size = 3,
  ): Promise<PostRes[]> => {
    const res = await fetch(
      API +
        '/api/community/posts' +
        '?category=' +
        category +
        '&page=' +
        page +
        '&size=' +
        size,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        credentials: 'include',
      },
    );
    if (!res.ok) {
      throw new Error('게시글 목록 요청 실패');
    }

    const json: ApiResponse<PostRes[]> = await res.json();
    return json.data;
  },

  // 게시글 삭제
  deletePost: async (postId: number): Promise<void> => {
    const res = await fetch(
      API + '/api/community/posts/' + postId + '/delete',
      {
        method: 'PATCH',
        headers: {
          Accept: 'application/json',
        },
        credentials: 'include',
      },
    );

    if (!res.ok) {
      throw new Error('게시글 삭제 실패');
    }
  },

  // S3 Presigned URL로 파일 업로드
  postUploadToS3: async (
    file: File,
    folderPath: string,
  ): Promise<string> => {
    // 1. 파일 확장자 추출
    const fileExtension = file.name.split('.').pop() || 'jpeg';

    // 2. 확장자에 따라 Content-Type 결정 (백엔드와 동일)
    const getContentType = (extension: string): string => {
      switch (extension.toLowerCase()) {
        case 'jpg':
        case 'jpeg':
          return 'image/jpeg';
        case 'png':
          return 'image/png';
        case 'gif':
          return 'image/gif';
        case 'webp':
          return 'image/webp';
        default:
          return 'application/octet-stream';
      }
    };

    const contentType = getContentType(fileExtension);

    // 3. 백엔드에서 presigned URL 요청
    const presignedRes = await fetch(`${API}/api/s3/presigned-url?extension=${fileExtension}`, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
      credentials: 'include',
    });

    if (!presignedRes.ok) {
      throw new Error('Presigned URL 획득 실패');
    }

    const response = await presignedRes.json();
    const presignedUrl = response.presignedUrl;
    const fileUrl = presignedUrl.split('?')[0]; // 쿼리 파라미터 제거

    // 4. Presigned URL로 S3에 파일 업로드
    // API 명세: Content-Type과 Content-Length 헤더 필수
    const uploadRes = await fetch(presignedUrl, {
      method: 'PUT',
      headers: {
        'Content-Type': contentType,
      },
      body: file,
    });

    if (!uploadRes.ok) {
      throw new Error('S3 업로드 실패');
    }

    // 4. 파일 URL 반환
    return fileUrl;
  },

  // 커뮤니티 로그인 유저 정보 조회
  getMyInfo: async (): Promise<MyInfo> => {
    const res = await fetch(API + '/api/community/me', {
      headers: {
        Accept: 'application/json',
      },
      credentials: 'include',
    });

    if (!res.ok) {
      throw new Error('내 정보 가져오기 실패');
    }
    const json = await res.json();
    return json.data;
  },

  // 댓글 리스트
  getCommentlist: async (postId: number): Promise<CommentRes[]> => {
    const res = await fetch(
      API + '/api/community/posts/' + postId + '/comments',
      {
        method: 'GET',
        headers: {
          Accept: 'application/json',
        },
        credentials: 'include',
      },
    );

    if (!res.ok) {
      throw new Error('댓글 조회 실패');
    }

    const json: ApiResponse<CommentRes[]> = await res.json();
    return json.data;
  },

  // 댓글작성
  postCommentCreate: async (postId: number, content: string): Promise<void> => {
    const res = await fetch(`${API}/api/community/posts/${postId}/comments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify({ content }),
    });

    if (!res.ok) {
      throw new Error('댓글 작성 실패');
    }
  },

  // 댓글삭제
  deleteComment: async (commentId: number): Promise<void> => {
    const res = await fetch(
      API + '/api/community/comments/' + commentId + '/delete',
      {
        method: 'PATCH',
        headers: {
          Accept: 'application/json',
        },
        credentials: 'include',
      },
    );

    if (!res.ok) {
      throw new Error('댓글 삭제 실패');
    }
  },

  // 좋아요
  toggleLike: async (postId: number) => {
    const res = await fetch(API + '/api/community/posts/' + postId + '/like', {
      method: 'PATCH',
      headers: {
        Accept: 'application/json',
      },
      credentials: 'include',
    });
    if (!res.ok) {
      throw new Error('좋아요 실패');
    }
  },

  // 북마크
  toggleBookmark: async (postId: number) => {
    const res = await fetch(
      API + '/api/community/posts/' + postId + '/bookmark',
      {
        method: 'PATCH',
        headers: {
          Accept: 'application/json',
        },
        credentials: 'include',
      },
    );
    if (!res.ok) {
      throw new Error('북마크 실패');
    }
  },

  // 게시글 단건 조회
  getPostById: async (postId: number) => {
    const res = await fetch(API + '/api/community/posts/' + postId, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
      credentials: 'include',
    });
    if (!res.ok) {
      throw new Error('게시글 조회 실패');
    }
    const result = await res.json();
    return result.data;
  },

  // 게시글 수정
  fetchUpdatePost: async (postId: number, data: WritePostReq) => {
    const res = await fetch(API + '/api/community/posts/' + postId, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      throw new Error('게시글 수정 실패');
    }

    return await res.json();
  },
};
