import GeneralDataUtils from '../../components/utils/GeneralDataUtils';

const SDDeliveryAddress = () => {
  const config = {
    tableName: 'SDDeliveryAddress',
    title: 'SDDeliveryAddress',
    singularTitle: '',
    codePrefix: 'SDDA',
    codeField: 'SDDeliveryAddressCode',
    nameField: 'SDDeliveryAddress',
    placeholder: 'Enter DeliveryAddress'
  };

  return <GeneralDataUtils config={config} />;
};

export default SDDeliveryAddress;