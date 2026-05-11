export class ResponseUtil {
  static successGetList(
    response: any[],
    currentPage: number,
    totalPage: number,
    totalCurrentData: number,
    totalData: number,
  ) {
    return {
      meta: {
        status: 200,
        type: 'OK',
        developer_message: 'Success',
        message: 'Success',
        timestamp: new Date().toISOString(),
      },
      response,
      current_page: currentPage,
      total_page: totalPage,
      total_current_data: totalCurrentData,
      total_data: totalData,
    };
  }

  static successGetId(response: any) {
    return {
      meta: {
        status: 200,
        type: 'OK',
        error_code: null,
        developer_message: 'Success',
        message: 'Success',
        timestamp: new Date().toISOString(),
      },
      response,
    };
  }

  static successPostPut(response: any, isPut = false) {
    return {
      meta: {
        status: isPut ? 200 : 201,
        type: 'OK',
        error_code: null,
        developer_message: 'Success',
        message: 'Success',
        timestamp: new Date().toISOString(),
      },
      response,
    };
  }

  static successDelete() {
    return {
      meta: {
        status: 204,
        type: 'OK',
        developer_message: 'Success',
        message: 'Success',
      },
    };
  }
}
